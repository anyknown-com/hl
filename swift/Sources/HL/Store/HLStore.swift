import Foundation
import Observation

public final class HLStore: Observable, @unchecked Sendable {
    public static let shared = HLStore()

    @TaskLocal public static var override: String?

    private let registrar = ObservationRegistrar()
    private let lock = NSLock()
    private var configuration: Configuration?
    private var current = ""
    private var tables: [String: MessageTable] = [:]
    private var fresh: MessageTable?

    public init() {}

    public var locale: String {
        registrar.access(self, keyPath: \.locale)

        return Self.override ?? lock.withLock { current }
    }

    public func configure(
        project: String,
        target: String,
        baseURL: URL? = nil,
        locales: [String],
        sourceLocale: String,
        fallbackLocale: String,
        bundled: URL,
        session: URLSession = .shared,
        cache: URL = .cachesDirectory.appending(path: "HL"),
        defaults: UserDefaults = .standard
    ) {
        let remote = baseURL.map {
            Remote(
                root: $0.appending(path: project).appending(path: target),
                session: session,
                directory: cache.appending(path: project).appending(path: target)
            )
        }

        install(
            Configuration(
                project: project,
                locales: locales,
                sourceLocale: sourceLocale,
                fallbackLocale: fallbackLocale,
                bundled: bundled,
                remote: remote,
                defaults: defaults
            ),
            replacing: true
        )
    }

    public func configuredIfNeeded(
        project: String,
        locales: [String],
        sourceLocale: String,
        fallbackLocale: String,
        bundled: URL?
    ) -> HLStore {
        install(
            Configuration(
                project: project,
                locales: locales,
                sourceLocale: sourceLocale,
                fallbackLocale: fallbackLocale,
                bundled: bundled,
                remote: nil,
                defaults: .standard
            ),
            replacing: false
        )

        return self
    }

    public func setLocale(_ locale: String?) async {
        // The write runs the observers of the defaults at once. SwiftUI's waits for a thread that may read a message now,
        // so the write must not hold the lock.
        if let configuration = lock.withLock({ configuration }) {
            configuration.defaults.set(locale, forKey: configuration.choiceKey)
        }

        registrar.withMutation(of: self, keyPath: \.locale) {
            lock.withLock {
                guard let configuration else { return }

                negotiateLocale(configuration)
            }
        }

        await refresh()
    }

    public func refresh() async {
        guard case let (remote, locale, builtAt)? = lock.withLock({ configuration?.remote.map { ($0, current, table(current).builtAt) } }),
              let update = await remote.update(locale, bundledAt: builtAt)
        else { return }

        registrar.withMutation(of: self, keyPath: \.locale) {
            lock.withLock {
                guard current == locale else { return }

                switch update {
                case .apply(let bundle): fresh = MessageTable(locale: locale, bundle: bundle)
                case .drop: fresh = nil
                }
            }
        }
    }

    public func format(_ key: String, _ arguments: [String: MessageValue] = [:]) -> String {
        formatToParts(key, arguments).map(\.value).joined()
    }

    public func formatToParts(_ key: String, _ arguments: [String: MessageValue] = [:]) -> [MessagePart] {
        guard case let (message, locale)? = lookup(key) else { return [.literal(key)] }

        return message.formatToParts(arguments, locale: locale)
    }

    public func has(_ key: String) -> Bool {
        lookup(key) != nil
    }

    private func install(_ configuration: Configuration, replacing: Bool) {
        guard replacing || lock.withLock({ self.configuration == nil }) else { return }

        registrar.withMutation(of: self, keyPath: \.locale) {
            lock.withLock {
                guard replacing || self.configuration == nil else { return }

                self.configuration = configuration
                tables = [:]
                negotiateLocale(configuration)
            }
        }
    }

    private func lookup(_ key: String) -> (Message, String)? {
        registrar.access(self, keyPath: \.locale)
        let wanted = Self.override

        return lock.withLock {
            guard let configuration else { return nil }

            let locale = wanted ?? current
            let shipped = [locale, configuration.fallbackLocale, configuration.sourceLocale].lazy
                .compactMap { locale in self.table(locale).message(key).map { ($0, locale) } }
                .first

            guard locale == current, let shipped, let message = fresh?.message(key),
                  Set(message.argumentNames) == Set(shipped.0.argumentNames)
            else { return shipped }

            return (message, locale)
        }
    }

    private func negotiateLocale(_ configuration: Configuration) {
        let chosen = configuration.defaults.string(forKey: configuration.choiceKey).map { [$0] } ?? []

        current = negotiate(
            candidates: chosen + Locale.preferredLanguages,
            supported: configuration.locales,
            fallback: configuration.fallbackLocale
        )

        let stored = configuration.remote?.stored(current)
        let builtAt = table(current).builtAt
        fresh = stored.flatMap {
            isNotOlder($0.bundle.builtAt, than: builtAt) ? MessageTable(locale: current, bundle: $0.bundle) : nil
        }
    }

    private func table(_ locale: String) -> MessageTable {
        if let table = tables[locale] { return table }

        let data = configuration?.bundled.flatMap { try? Data(contentsOf: $0.appending(path: "\(locale).json")) }
        let bundle = data.flatMap { try? JSONDecoder().decode(MessageBundle.self, from: $0) }
        let table = MessageTable(locale: locale, bundle: bundle ?? MessageBundle(builtAt: "", messages: [:]))
        tables[locale] = table

        return table
    }
}
