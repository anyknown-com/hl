import Foundation

/// Picks the supported locale for the first candidate that has one, else `fallback`.
///
/// Mirrors `negotiate` in `@anyknown/hl`. Per candidate: exact (case-insensitive, `_` accepted for `-`)
/// → Chinese script (`zh-HK`, `zh-MO`, `zh-Hant*` → `zh-TW`; `zh-Hans*`, `zh-CN`, `zh-SG`, `zh-MY` → `zh-CN`),
/// before region stripping so `zh-HK` never lands on a bare (usually Simplified) `zh`
/// → language without region (`en-GB` → `en`) → any supported locale of the same language
/// (`en` → `en-US`; `zh-CN` → `zh-TW` when only that exists). The result is spelled as in `supported`.
public func negotiate(candidates: [String], supported: [String], fallback: String) -> String {
    for candidate in candidates {
        if let hit = match(candidate, supported) { return hit }
    }
    return fallback
}

private func match(_ candidate: String, _ supported: [String]) -> String? {
    let tag = normalize(candidate)
    guard !tag.isEmpty, tag != "*" else { return nil }
    let language = lang(tag)
    func find(_ wanted: String) -> String? {
        supported.first { normalize($0) == wanted }
    }
    if let hit = find(tag) { return hit }
    if let script = scriptTarget(tag), let hit = find(script) { return hit }
    if let hit = find(language) { return hit }
    return supported.first { lang(normalize($0)) == language }
}

// Chinese is split by script, not region: Hong Kong and Macau read Traditional like Taiwan.
private func scriptTarget(_ tag: String) -> String? {
    let parts = tag.split(separator: "-").map(String.init)
    guard parts.first == "zh", parts.count > 1 else { return nil }
    switch parts[1] {
    case "hant", "hk", "mo", "tw": return "zh-tw"
    case "hans", "cn", "sg", "my": return "zh-cn"
    default: return nil
    }
}

private func lang(_ tag: String) -> String {
    String(tag.split(separator: "-").first ?? "")
}

private func normalize(_ tag: String) -> String {
    tag.trimmingCharacters(in: .whitespaces).replacingOccurrences(of: "_", with: "-").lowercased()
}
