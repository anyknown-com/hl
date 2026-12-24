import Foundation
import HL
import Observation
import os
import Testing

struct HLStoreTests {
    private static let builtAt = "2026-12-01T00:00:00.000Z"
    private static let bundled = [
        "zh-Hant": #""app.hi": "嗨 {name}", "app.files": "{count, plural, other {# 個檔案}}", "app.later": "稍後", "app.only": "只有來源""#,
        "en": #""app.hi": "Hi {name}", "app.files": "{count, plural, one {# file} other {# files}}", "app.later": "Later""#,
        "ja": #""app.hi": "こんにちは {name}", "app.files": "{count, plural, other {# 件}}""#,
    ]

    private let directory = FileManager.default.temporaryDirectory.appending(path: "HLStoreTests-\(UUID().uuidString)")
    private let suite = "HLStoreTests-\(UUID().uuidString)"
    private let sam: [String: MessageValue] = ["name": .string("Sam")]

    private func make(_ server: StubServer, defaults own: UserDefaults? = nil) throws -> HLStore {
        let bundled = directory.appending(path: "bundled")
        let defaults = try own ?? #require(UserDefaults(suiteName: suite))
        let store = HLStore()
        try FileManager.default.createDirectory(at: bundled, withIntermediateDirectories: true)

        for (locale, messages) in Self.bundled {
            let body = #"{"builtAt": "\#(Self.builtAt)", "messages": {\#(messages)}}"#
            try Data(body.utf8).write(to: bundled.appending(path: "\(locale).json"))
        }

        defaults.set("ja", forKey: "hl.demo.locale")
        store.configure(
            project: "demo",
            target: "app",
            baseURL: URL(string: "https://hl.test"),
            locales: ["zh-Hant", "en", "ja"],
            sourceLocale: "zh-Hant",
            fallbackLocale: "en",
            bundled: bundled,
            session: server.session,
            cache: directory.appending(path: "cache"),
            defaults: defaults
        )

        return store
    }

    private func manifest(_ etag: String, _ hash: String, builtAt: String = "2026-12-02T00:00:00.000Z") -> StubServer.Reply {
        .init(status: 200, etag: etag, body: #"{"version": 1, "published": "\#(builtAt)", "builtAt": "\#(builtAt)", "locales": {"ja": "\#(hash)"}}"#)
    }

    private func bundle(_ messages: String) -> StubServer.Reply {
        .init(status: 200, body: #"{"builtAt": "2026-12-02T00:00:00.000Z", "messages": {\#(messages)}}"#)
    }

    @Test func bundledTextComesFirstWithoutNetwork() async throws {
        let server = StubServer()
        let store = try make(server)

        #expect(store.locale == "ja")
        #expect(store.format("app.hi", sam) == "こんにちは Sam")
        #expect(store.format("app.later") == "Later")
        #expect(store.format("app.only") == "只有來源")
        #expect(store.format("app.missing") == "app.missing")
        #expect(store.has("app.only") && !store.has("app.missing"))
        HLStore.$override.withValue("en") {
            #expect(store.format("app.files", ["count": .number(2)]) == "2 files")
        }

        await store.refresh()

        #expect(store.format("app.hi", sam) == "こんにちは Sam")
        #expect(server.requests.map { $0.url?.path } == ["/demo/app/manifest.json"])
    }

    /// SwiftUI's observer of the defaults waits for the main thread, which may read a message at that moment.
    @Test func anObserverOfTheStoredChoiceCanWaitForAThreadThatReads() async throws {
        let defaults = try #require(UserDefaults(suiteName: suite))
        let store = try make(StubServer(), defaults: defaults)
        let reads = OSAllocatedUnfairLock(initialState: [Bool]())
        let observer = NotificationCenter.default.addObserver(
            forName: UserDefaults.didChangeNotification, object: defaults, queue: nil
        ) { _ in
            let done = DispatchSemaphore(value: 0)
            Thread.detachNewThread {
                _ = store.format("app.later")
                done.signal()
            }
            let finished = done.wait(timeout: .now() + 5) == .success
            reads.withLock { $0.append(finished) }
        }
        defer { NotificationCenter.default.removeObserver(observer) }

        await store.setLocale("en")

        #expect(reads.withLock { !$0.isEmpty && $0.allSatisfy(\.self) })
        #expect(store.locale == "en")
    }

    @Test func configuredIfNeededKeepsAnEarlierConfigure() throws {
        let store = try make(StubServer())

        #expect(store.configuredIfNeeded(project: "demo", locales: ["en"], sourceLocale: "en", fallbackLocale: "en", bundled: nil) === store)
        #expect(store.locale == "ja")
        #expect(store.format("app.hi", sam) == "こんにちは Sam")
    }

    @Test func notModifiedKeepsText() async throws {
        let server = StubServer([manifest("m1", "h1"), bundle(#""app.hi": "やあ {name}""#), .init(status: 304)])
        let store = try make(server)

        await store.refresh()
        await store.refresh()

        #expect(store.format("app.hi", sam) == "やあ Sam")
        #expect(server.requests.count == 3)
        #expect(server.requests.last?.value(forHTTPHeaderField: "If-None-Match") == "m1")
    }

    @Test func newHashDownloadsStoresAndApplies() async throws {
        let server = StubServer([
            manifest("m1", "h1"), bundle(#""app.hi": "やあ {name}""#),
            manifest("m2", "h2"), bundle(#""app.hi": "おはよう {name}""#),
        ])
        let store = try make(server)
        let changed = OSAllocatedUnfairLock(initialState: false)

        await store.refresh()

        #expect(store.format("app.hi", sam) == "やあ Sam")
        withObservationTracking { _ = store.format("app.hi", sam) } onChange: { changed.withLock { $0 = true } }

        await store.refresh()

        #expect(store.format("app.hi", sam) == "おはよう Sam")
        #expect(changed.withLock { $0 })
        #expect(server.requests.map { $0.url?.path } == [
            "/demo/app/manifest.json", "/demo/app/v/h1/ja.json", "/demo/app/manifest.json", "/demo/app/v/h2/ja.json",
        ])
        #expect(try make(StubServer()).format("app.hi", sam) == "おはよう Sam")
    }

    @Test func badRemoteMessageFallsBack() async throws {
        let store = try make(StubServer([
            manifest("m1", "h1"),
            bundle(#""app.hi": "やあ {nom}", "app.files": "{count, plural, other {# 件", "app.later": "あとで""#),
        ]))

        await store.refresh()

        #expect(store.format("app.hi", sam) == "こんにちは Sam")
        #expect(store.format("app.files", ["count": .number(2)]) == "2 件")
        #expect(store.format("app.later") == "あとで")
    }

    @Test func olderManifestIsIgnoredAndDropsTheStoredCopy() async throws {
        let server = StubServer([
            manifest("m1", "h1"), bundle(#""app.hi": "やあ {name}""#),
            manifest("m2", "h0", builtAt: "2026-11-30T23:59:59Z"),
        ])
        let store = try make(server)

        await store.refresh()

        #expect(store.format("app.hi", sam) == "やあ Sam")

        await store.refresh()

        #expect(store.format("app.hi", sam) == "こんにちは Sam")
        #expect(server.requests.map { $0.url?.path } == [
            "/demo/app/manifest.json", "/demo/app/v/h1/ja.json", "/demo/app/manifest.json",
        ])
        #expect(try make(StubServer()).format("app.hi", sam) == "こんにちは Sam")
    }
}
