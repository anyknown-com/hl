import Foundation

/// Translations for one project on an hl.anyknown.com server.
///
/// `t` answers from the last fetched locale JSON, then the bundled JSON for the current locale,
/// then the bundled JSON for `fallbackLocale`, then the key itself. A fetched string is skipped
/// when the fetched `fallbackLocale` text for its key differs from the bundled one. The fetched
/// JSON is kept in the Caches directory, so a later launch starts from it before `refresh()` returns.
public actor I18n {
    private let endpoint: URL
    private let session: URLSession
    private let cache: URL
    private let defaults: UserDefaults
    private let localeKey: String
    private let bundled: [String]
    /// Bumped by each `refresh()`; a refresh that is no longer the latest drops what it fetched.
    private var refreshes = 0

    /// The state at init, so `I18nStore` can render before its first `await`.
    nonisolated let initial: Catalog
    private(set) var catalog: Catalog
    private var supported: [String]

    public var locale: String { catalog.locale }

    /// - Parameters:
    ///   - bundle: Messages shipped in the app, by locale. They serve offline and first launch.
    ///     Ordered: a locale that matches only by language picks the first bundled one, as in
    ///     `@anyknown/hl`.
    ///   - cacheDirectory: Where fetched JSON is kept. Defaults to
    ///     `Caches/HL/<baseURL, percent-encoded>/<project>`.
    ///   - defaultsSuite: The `UserDefaults` suite where `setLocale` persists the choice; `nil` is
    ///     `.standard`. A suite name rather than an instance, because `UserDefaults` is not `Sendable`.
    public init(
        baseURL: URL,
        project: String,
        fallbackLocale: String,
        bundle: KeyValuePairs<String, [String: String]> = [:],
        session: URLSession = .shared,
        cacheDirectory: URL? = nil,
        defaultsSuite: String? = nil
    ) {
        let defaults = defaultsSuite.flatMap(UserDefaults.init(suiteName:)) ?? .standard
        let cache = cacheDirectory
            ?? URL.cachesDirectory.appending(path: "HL")
            .appending(path: Self.namespace(baseURL)).appending(path: project)
        let localeKey = "hl.\(project).locale"
        let bundled = bundle.map(\.key)
        let published = Self.read("manifest", in: cache)
            .flatMap { try? JSONDecoder().decode(Manifest.self, from: $0.body) }?.locales ?? []
        let supported = Self.supported(published, bundled, fallbackLocale)
        let locale = negotiate(
            candidates: Self.candidates(defaults.string(forKey: localeKey)),
            supported: supported,
            fallback: fallbackLocale
        )
        let catalog = Catalog(
            locale: locale,
            fallbackLocale: fallbackLocale,
            remote: Self.messages(locale, in: cache),
            source: Self.messages(fallbackLocale, in: cache),
            bundle: Dictionary(bundle.map { ($0.key, $0.value) }, uniquingKeysWith: { _, last in last })
        )

        self.endpoint = baseURL.appending(path: "api/v1/projects").appending(path: project)
        self.session = session
        self.cache = cache
        self.defaults = defaults
        self.localeKey = localeKey
        self.bundled = bundled
        self.supported = supported
        self.initial = catalog
        self.catalog = catalog
    }

    public func t(_ key: String, _ vars: [String: String] = [:]) -> String {
        catalog.t(key, vars)
    }

    /// Persists `locale` and switches to the best supported match, using only what is cached.
    /// Call `refresh()` afterwards to fetch the new locale.
    public func setLocale(_ locale: String) {
        defaults.set(locale, forKey: localeKey)
        renegotiate()
    }

    /// Fetches the manifest, renegotiates, then revalidates the current locale and `fallbackLocale`
    /// with `If-None-Match`.
    /// Network and decoding failures leave the cached and bundled messages in place. When refreshes
    /// overlap, only the latest one applies what it fetched.
    public func refresh() async {
        refreshes += 1
        let generation = refreshes
        let manifestURL = endpoint.appending(path: "manifest.json")
        let fetchedManifest = await fetch(manifestURL, etag: Self.read("manifest", in: cache)?.etag)
        guard generation == refreshes else { return }
        if case let .fresh(body, etag) = fetchedManifest,
           let manifest = try? JSONDecoder().decode(Manifest.self, from: body) {
            write("manifest", body, etag)
            supported = Self.supported(manifest.locales, bundled, catalog.fallbackLocale)
            renegotiate()
        }

        let locale = catalog.locale
        let fallback = catalog.fallbackLocale
        let messages = await revalidate(locale, generation)
        if let messages, catalog.locale == locale { catalog.remote = messages }

        let source = locale == fallback ? messages : await revalidate(fallback, generation)
        if let source { catalog.source = source }
    }

    private func revalidate(_ locale: String, _ generation: Int) async -> [String: String]? {
        let url = endpoint.appending(path: "locales").appending(path: "\(locale).json")
        let fetched = await fetch(url, etag: Self.read(locale, in: cache)?.etag)
        guard generation == refreshes,
              case let .fresh(body, etag) = fetched,
              let messages = try? JSONDecoder().decode([String: String].self, from: body)
        else { return nil }

        write(locale, body, etag)
        return messages
    }

    private func renegotiate() {
        let locale = negotiate(
            candidates: Self.candidates(defaults.string(forKey: localeKey)),
            supported: supported,
            fallback: catalog.fallbackLocale
        )
        guard locale != catalog.locale else { return }

        catalog.locale = locale
        catalog.remote = Self.messages(locale, in: cache)
    }

    // MARK: Network

    private enum Fetched {
        case fresh(Data, etag: String?)
        case unchanged
    }

    private func fetch(_ url: URL, etag: String?) async -> Fetched? {
        var request = URLRequest(url: url)
        // The ETag cache below is the only cache; URLCache would hide the 304.
        request.cachePolicy = .reloadIgnoringLocalCacheData
        if let etag { request.setValue(etag, forHTTPHeaderField: "If-None-Match") }

        guard let (data, response) = try? await session.data(for: request),
              let http = response as? HTTPURLResponse
        else { return nil }

        switch http.statusCode {
        case 200: return .fresh(data, etag: http.value(forHTTPHeaderField: "ETag"))
        case 304: return .unchanged
        default: return nil
        }
    }

    // MARK: Disk

    private func write(_ name: String, _ body: Data, _ etag: String?) {
        try? FileManager.default.createDirectory(at: cache, withIntermediateDirectories: true)
        let etagFile = cache.appending(path: "\(name).etag")
        try? FileManager.default.removeItem(at: etagFile)
        guard (try? body.write(to: cache.appending(path: "\(name).json"), options: .atomic)) != nil else { return }
        if let etag { try? Data(etag.utf8).write(to: etagFile, options: .atomic) }
    }

    private static func read(_ name: String, in cache: URL) -> (body: Data, etag: String?)? {
        guard let body = try? Data(contentsOf: cache.appending(path: "\(name).json")) else { return nil }
        let etag = (try? Data(contentsOf: cache.appending(path: "\(name).etag"))).map { String(decoding: $0, as: UTF8.self) }
        return (body, etag)
    }

    private static func messages(_ locale: String, in cache: URL) -> [String: String] {
        read(locale, in: cache).flatMap { try? JSONDecoder().decode([String: String].self, from: $0.body) } ?? [:]
    }

    // MARK: Negotiation inputs

    private static func candidates(_ persisted: String?) -> [String] {
        [persisted].compactMap { $0 } + Locale.preferredLanguages
    }

    /// Same list as `@anyknown/hl`: published (manifest order), then bundled (declared order),
    /// then the fallback, each locale once.
    private static func supported(_ published: [String], _ bundled: [String], _ fallback: String) -> [String] {
        var seen = Set<String>()
        return (published + bundled + [fallback]).filter { seen.insert($0).inserted }
    }

    /// One cache per server, so two servers that host the same project slug never share files.
    private static func namespace(_ baseURL: URL) -> String {
        var base = baseURL.absoluteString
        while base.hasSuffix("/") { base.removeLast() }
        return base.addingPercentEncoding(withAllowedCharacters: .alphanumerics.union(.init(charactersIn: "-._"))) ?? base
    }
}

private struct Manifest: Decodable {
    let locales: [String]
}
