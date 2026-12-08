import Observation

/// A main-actor mirror of `I18n` for SwiftUI: `t` is synchronous, and views that read it
/// re-render when the locale or the fetched messages change.
@MainActor
@Observable
public final class I18nStore {
    @ObservationIgnored public let i18n: I18n
    private var catalog: Catalog

    public var locale: String { catalog.locale }

    /// Starts from what `i18n` had at init (cached and bundled messages); call `refresh()` to fetch.
    public init(_ i18n: I18n) {
        self.i18n = i18n
        self.catalog = i18n.initial
    }

    public func t(_ key: String, _ vars: [String: String] = [:]) -> String {
        catalog.t(key, vars)
    }

    /// Switches right away using cached and bundled messages, then fetches the new locale.
    public func setLocale(_ locale: String) async {
        await i18n.setLocale(locale)
        catalog = await i18n.catalog
        await refresh()
    }

    public func refresh() async {
        await i18n.refresh()
        catalog = await i18n.catalog
    }
}
