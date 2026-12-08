import Foundation

func negotiate(candidates: [String], supported: [String], fallback: String) -> String {
    candidates.lazy.compactMap { match($0, supported) }.first ?? fallback
}

private func match(_ candidate: String, _ supported: [String]) -> String? {
    let tag = candidate.trimmingCharacters(in: .whitespaces).replacingOccurrences(of: "_", with: "-").lowercased()
    let base = language(tag)
    let wanted = [tag, chineseScript(tag), base, base == "zh" ? "zh-hant" : nil].compactMap { $0 }

    guard !base.isEmpty, base != "*" else { return nil }

    return wanted.lazy.compactMap { want in supported.first { $0.lowercased() == want } }.first
        ?? supported.first { language($0.lowercased()) == base }
}

private func language(_ tag: String) -> String {
    String(tag.prefix { $0 != "-" })
}
