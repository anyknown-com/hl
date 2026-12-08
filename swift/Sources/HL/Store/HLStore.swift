import Foundation
import Observation

public final class HLStore: Observable, @unchecked Sendable {
    public static let shared = HLStore()

    @TaskLocal public static var override: String?

    private let registrar = ObservationRegistrar()
    private let lock = NSLock()
    private var locales: [String] = []
    private var sourceLocale = ""
    private var fallbackLocale = ""
    private var bundled: URL?
    private var remote: Remote?
    private var defaults = UserDefaults.standard
    private var choiceKey = ""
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

        registrar.withMutation(of: self, keyPath: \.locale) {
            lock.withLock {
                self.locales = locales
                self.sourceLocale = sourceLocale
                self.fallbackLocale = fallbackLocale
                self.bundled = bundled
                self.remote = remote
                self.defaults = defaults
                self.choiceKey = "hl.\(project).locale"
                self.tables = [:]
                negotiateLocale()
            }
        }
    }

    public func setLocale(_ locale: String?) async {
        registrar.withMutation(of: self, keyPath: \.locale) {
            lock.withLock {
                defaults.set(locale, forKey: choiceKey)
                negotiateLocale()
            }
        }

        await refresh()
    }

    public func refresh() async {
        guard case let (remote, locale, builtAt)? = lock.withLock({ remote.map { ($0, current, table(current).builtAt) } }),
              let stored = await remote.latest(locale, notOlderThan: builtAt)
        else { return }

        registrar.withMutation(of: self, keyPath: \.locale) {
            lock.withLock {
                if current == locale { fresh = MessageTable(locale: locale, bundle: stored.bundle) }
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

    private func lookup(_ key: String) -> (Message, String)? {
        registrar.access(self, keyPath: \.locale)
        let wanted = Self.override

        return lock.withLock {
            let locale = wanted ?? current

            if let message = remoteMessage(key, locale) { return (message, locale) }

            return [locale, fallbackLocale, sourceLocale].lazy
                .compactMap { locale in self.table(locale).message(key).map { ($0, locale) } }
                .first
        }
    }

    private func remoteMessage(_ key: String, _ locale: String) -> Message? {
        guard locale == current, let message = fresh?.message(key), let source = table(sourceLocale).message(key) else {
            return nil
        }

        return Set(message.argumentNames) == Set(source.argumentNames) ? message : nil
    }

    private func negotiateLocale() {
        let chosen = defaults.string(forKey: choiceKey).map { [$0] } ?? []
        current = negotiate(candidates: chosen + Locale.preferredLanguages, supported: locales, fallback: fallbackLocale)

        let stored = remote?.stored(current)
        let builtAt = table(current).builtAt
        fresh = stored.flatMap {
            isNotOlder($0.bundle.builtAt, than: builtAt) ? MessageTable(locale: current, bundle: $0.bundle) : nil
        }
    }

    private func table(_ locale: String) -> MessageTable {
        if let table = tables[locale] { return table }

        let data = bundled.flatMap { try? Data(contentsOf: $0.appending(path: "\(locale).json")) }
        let bundle = data.flatMap { try? JSONDecoder().decode(MessageBundle.self, from: $0) }
        let table = MessageTable(locale: locale, bundle: bundle ?? MessageBundle(builtAt: "", messages: [:]))
        tables[locale] = table

        return table
    }
}
