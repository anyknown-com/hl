func chineseScript(_ tag: String) -> String? {
    let subtags = tag.split(separator: "-")

    guard subtags.first == "zh", subtags.count > 1 else { return nil }

    switch subtags[1] {
    case "hant", "tw", "hk", "mo": return "zh-hant"
    case "hans", "cn", "sg": return "zh-hans"
    default: return nil
    }
}
