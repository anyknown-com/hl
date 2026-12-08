/// Everything `t` needs, as a value both the actor and the main-actor store can hold.
struct Catalog: Sendable {
    var locale: String
    let fallbackLocale: String
    var remote: [String: String]
    var source: [String: String]
    let bundle: [String: [String: String]]

    func t(_ key: String, _ vars: [String: String]) -> String {
        let template = fresh(key) ?? bundle[locale]?[key] ?? bundle[fallbackLocale]?[key] ?? key
        return interpolate(template, vars)
    }

    private func fresh(_ key: String) -> String? {
        guard let remoteSource = source[key], let bundledSource = bundle[fallbackLocale]?[key] else { return remote[key] }

        return remoteSource == bundledSource ? remote[key] : nil
    }
}

/// Replaces each `{name}` that has a value in `vars`; unknown placeholders stay as written.
/// One pass, so a substituted value is never expanded again.
func interpolate(_ template: String, _ vars: [String: String]) -> String {
    guard !vars.isEmpty, template.contains("{") else { return template }

    var out = ""
    var rest = template[...]

    while let open = rest.firstIndex(of: "{") {
        out += rest[..<open]
        let after = rest[rest.index(after: open)...]

        guard let close = after.firstIndex(where: { $0 == "}" || $0 == "{" }), after[close] == "}" else {
            out += "{"
            rest = after
            continue
        }

        let name = String(after[..<close])
        out += vars[name] ?? "{\(name)}"
        rest = after[after.index(after: close)...]
    }

    return out + rest
}
