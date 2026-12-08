import Foundation

func pluralOperands(_ number: Double) -> [String: Double] {
    let digits = number.magnitude.formatted(decimalStyle(Locale(identifier: "en_US_POSIX")).grouping(.never))
    let fraction = digits.split(separator: ".").dropFirst().first ?? ""
    let n = Double(digits)!
    let visible = Double(fraction.count)
    let value = Double(fraction) ?? 0

    return ["n": n, "i": n.rounded(.towardZero), "v": visible, "w": visible, "f": value, "t": value, "e": 0]
}
