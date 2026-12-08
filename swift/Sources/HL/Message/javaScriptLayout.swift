func javaScriptLayout(_ digits: String, point: Int) -> String {
    switch point {
    case digits.count...21:
        return digits + String(repeating: "0", count: point - digits.count)
    case 1...21:
        return "\(digits.prefix(point)).\(digits.dropFirst(point))"
    case -5...0:
        return "0." + String(repeating: "0", count: -point) + digits
    default:
        let mantissa = digits.count > 1 ? "\(digits.prefix(1)).\(digits.dropFirst())" : digits

        return "\(mantissa)e\(point > 0 ? "+" : "-")\((point - 1).magnitude)"
    }
}
