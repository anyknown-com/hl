public enum MessageValue: Sendable {
    case string(String)
    case number(Double)

    var stringValue: String {
        switch self {
        case .string(let text): text
        case .number(let number): javaScriptString(number)
        }
    }

    var doubleValue: Double {
        switch self {
        case .string(let text): Double(text) ?? .nan
        case .number(let number): number
        }
    }
}
