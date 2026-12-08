import HL
import Foundation
import Testing

struct I18nTests {
    private let baseURL = URL(string: "https://i18n.test")!
    private let bundle: KeyValuePairs<String, [String: String]> = [
        "en": ["a": "A en", "b": "B en", "c": "C en", "hi": "Hi {name}"],
        "zh-TW": ["a": "A tw", "b": "B tw"],
    ]
    private let cache = FileManager.default.temporaryDirectory.appending(path: "HLTests-\(UUID().uuidString)")
    private let suite = "HLTests-\(UUID().uuidString)"
    private var defaults: UserDefaults { UserDefaults(suiteName: suite)! }

    init() {
        defaults.set("zh-TW", forKey: "hl.demo.locale")
    }

    private func manifest(_ locales: [String]) -> StubServer.Reply {
        let list = locales.map { "\"\($0)\"" }.joined(separator: ",")
        return .init(status: 200, etag: "\"m1\"", body: #"{"source_locale":"en","locales":[\#(list)],"version":1,"published_at":1791158400000,"etags":{}}"#)
    }

    private func make(_ server: StubServer) -> I18n {
        I18n(
            baseURL: baseURL,
            project: "demo",
            fallbackLocale: "en",
            bundle: bundle,
            session: server.session,
            cacheDirectory: cache,
            defaultsSuite: suite
        )
    }

    @Test func fallsBackFromRemoteToBundleToFallbackToKey() async {
        let server = StubServer([manifest(["en", "zh-TW"]), .init(status: 200, etag: "\"v1\"", body: #"{"a":"A remote"}"#)])
        let i18n = make(server)

        await i18n.refresh()

        #expect(await i18n.locale == "zh-TW")
        #expect(await i18n.t("a") == "A remote")
        #expect(await i18n.t("b") == "B tw")
        #expect(await i18n.t("c") == "C en")
        #expect(await i18n.t("missing.key") == "missing.key")
        #expect(await i18n.t("hi", ["name": "Sam"]) == "Hi Sam")
        #expect(server.requests.map { $0.url?.path } == [
            "/api/v1/projects/demo/manifest.json",
            "/api/v1/projects/demo/locales/zh-TW.json",
            "/api/v1/projects/demo/locales/en.json",
        ])
    }

    @Test func aRemoteStringWhoseEnSourceChangedDoesNotOverrideTheBundle() async {
        let i18n = make(StubServer([
            manifest(["en", "zh-TW"]),
            .init(status: 200, etag: "\"v1\"", body: #"{"a":"A old tw","b":"B remote","new":"New remote"}"#),
            .init(status: 200, etag: "\"e1\"", body: #"{"a":"A old en","b":"B en"}"#),
        ]))

        await i18n.refresh()

        #expect(await i18n.t("a") == "A tw")
        #expect(await i18n.t("b") == "B remote")
        #expect(await i18n.t("new") == "New remote")

        await i18n.setLocale("en")

        #expect(await i18n.t("a") == "A en")
    }

    @Test func reusesTheCacheOn304() async {
        await make(StubServer([manifest(["en", "zh-TW"]), .init(status: 200, etag: "\"v1\"", body: #"{"a":"A remote"}"#)])).refresh()

        let server = StubServer([.init(status: 304), .init(status: 304)])
        let relaunched = make(server)

        #expect(await relaunched.t("a") == "A remote", "cached body serves before refresh")
        await relaunched.refresh()

        #expect(await relaunched.t("a") == "A remote")
        #expect(server.requests.map { $0.value(forHTTPHeaderField: "If-None-Match") } == ["\"m1\"", "\"v1\"", nil])
    }

    @Test func replacesTheCacheOnANewETag() async {
        await make(StubServer([manifest(["en", "zh-TW"]), .init(status: 200, etag: "\"v1\"", body: #"{"a":"A v1"}"#)])).refresh()
        await make(StubServer([.init(status: 304), .init(status: 200, etag: "\"v2\"", body: #"{"a":"A v2"}"#)])).refresh()

        let server = StubServer()
        let relaunched = make(server)
        await relaunched.refresh()

        #expect(await relaunched.t("a") == "A v2")
        #expect(server.requests[1].value(forHTTPHeaderField: "If-None-Match") == "\"v2\"")
    }

    @Test func servesTheBundleOfflineOnFirstLaunch() async {
        let i18n = make(StubServer())

        await i18n.refresh()

        #expect(await i18n.locale == "zh-TW")
        #expect(await i18n.t("a") == "A tw")
        #expect(await i18n.t("c") == "C en")
    }

    @Test func keepsTheCacheWhenOfflineOrOnServerErrors() async {
        await make(StubServer([manifest(["en", "zh-TW"]), .init(status: 200, etag: "\"v1\"", body: #"{"a":"A remote"}"#)])).refresh()

        let offline = make(StubServer())
        await offline.refresh()
        #expect(await offline.t("a") == "A remote")

        let failing = make(StubServer([.init(status: 500), .init(status: 200, body: "not json")]))
        await failing.refresh()
        #expect(await failing.t("a") == "A remote")
    }

    @Test func adoptsALocaleTheManifestAdds() async {
        defaults.set("ja", forKey: "hl.demo.locale")
        let server = StubServer([manifest(["en", "zh-TW", "ja"]), .init(status: 200, etag: "\"j1\"", body: #"{"a":"A ja"}"#)])
        let i18n = make(server)

        #expect(await i18n.locale != "ja", "ja is unknown until the manifest lists it")
        await i18n.refresh()

        #expect(await i18n.locale == "ja")
        #expect(await i18n.t("a") == "A ja")
        #expect(await i18n.t("c") == "C en")
    }

    @Test func ignoresAnOlderDictionaryThatLandsLast() async throws {
        let server = StubServer([
            manifest(["en", "zh-TW"]),
            .init(status: 200, etag: "\"v1\"", body: #"{"a":"A old"}"#, delay: 0.3),
            manifest(["en", "zh-TW"]),
            .init(status: 200, etag: "\"v2\"", body: #"{"a":"A new"}"#),
        ])
        let i18n = make(server)

        let older = Task { await i18n.refresh() }
        while server.requests.count < 2 { try await Task.sleep(for: .milliseconds(5)) }
        await i18n.refresh()
        await older.value

        #expect(await i18n.t("a") == "A new")
        #expect(await make(StubServer()).t("a") == "A new", "the cache on disk is the newer body too")
    }

    @Test func ignoresAnOlderManifestThatLandsLast() async throws {
        defaults.set("ja", forKey: "hl.demo.locale")
        let server = StubServer([
            .init(status: 200, etag: "\"m0\"", body: #"{"locales":["en","zh-TW"]}"#, delay: 0.3),
            manifest(["en", "zh-TW", "ja"]),
            .init(status: 200, etag: "\"j1\"", body: #"{"a":"A ja"}"#),
        ])
        let i18n = make(server)

        let older = Task { await i18n.refresh() }
        while server.requests.isEmpty { try await Task.sleep(for: .milliseconds(5)) }
        await i18n.refresh()
        await older.value

        #expect(await i18n.locale == "ja")
        #expect(await i18n.t("a") == "A ja")
        #expect(await make(StubServer()).locale == "ja", "the manifest on disk is the newer one too")
    }

    @Test func keepsTheCachesOfTwoServersApart() async {
        let project = "ns-\(UUID().uuidString)"
        defaults.set("zh-TW", forKey: "hl.\(project).locale")
        defer {
            let root = URL.cachesDirectory.appending(path: "HL")
            let dirs = FileManager.default.enumerator(at: root, includingPropertiesForKeys: nil)?.allObjects
                .compactMap { $0 as? URL }.filter { $0.lastPathComponent == project } ?? []
            for dir in dirs {
                try? FileManager.default.removeItem(at: dir)
                let parent = dir.deletingLastPathComponent()
                if (try? FileManager.default.contentsOfDirectory(at: parent, includingPropertiesForKeys: nil))?.isEmpty == true {
                    try? FileManager.default.removeItem(at: parent)
                }
            }
        }
        func make(_ baseURL: String, _ server: StubServer) -> I18n {
            I18n(baseURL: URL(string: baseURL)!, project: project, fallbackLocale: "en", bundle: bundle,
                 session: server.session, defaultsSuite: suite)
        }

        await make("https://i18n.test", StubServer([
            manifest(["en", "zh-TW"]),
            .init(status: 200, etag: "\"v1\"", body: #"{"a":"A remote"}"#),
        ])).refresh()

        #expect(await make("https://other.test", StubServer()).t("a") == "A tw")
        #expect(await make("https://i18n.test/", StubServer()).t("a") == "A remote")
    }

    // Supported locales are built as in `@anyknown/hl`: manifest order, then bundled in
    // declared order, then the fallback, each once. Same inputs, same answer in both SDKs.
    @Test func bundledLocalesKeepTheirDeclaredOrder() async {
        defaults.set("zh", forKey: "hl.demo.locale")
        let i18n = I18n(
            baseURL: baseURL, project: "demo", fallbackLocale: "en",
            bundle: ["en": [:], "zh-TW": [:], "zh-CN": [:]],
            session: StubServer().session, cacheDirectory: cache, defaultsSuite: suite
        )

        #expect(await i18n.locale == "zh-TW")
    }

    @Test func theFallbackIsASupportedLocale() async {
        defaults.set("en-AU", forKey: "hl.demo.locale")
        let i18n = I18n(
            baseURL: baseURL, project: "demo", fallbackLocale: "en",
            session: StubServer([manifest(["en-US"])]).session, cacheDirectory: cache, defaultsSuite: suite
        )

        await i18n.refresh()

        #expect(await i18n.locale == "en")
    }

    @Test func persistsTheChosenLocale() async {
        let i18n = make(StubServer())

        await i18n.setLocale("en-GB")

        #expect(await i18n.locale == "en")
        #expect(await i18n.t("a") == "A en")
        #expect(defaults.string(forKey: "hl.demo.locale") == "en-GB")
        #expect(await make(StubServer()).locale == "en")
    }

    @MainActor
    @Test func storeMirrorsTheActor() async {
        let store = I18nStore(make(StubServer([
            manifest(["en", "zh-TW"]),
            .init(status: 200, etag: "\"v1\"", body: #"{"a":"A remote"}"#),
            .init(status: 404),
            manifest(["en", "zh-TW"]),
            .init(status: 200, etag: "\"e1\"", body: #"{"d":"D en remote"}"#),
        ])))

        #expect(store.locale == "zh-TW")
        #expect(store.t("a") == "A tw")

        await store.refresh()
        #expect(store.t("a") == "A remote")

        await store.setLocale("en")
        #expect(store.locale == "en")
        #expect(store.t("d") == "D en remote")
        #expect(store.t("hi", ["name": "Sam"]) == "Hi Sam")
    }
}
