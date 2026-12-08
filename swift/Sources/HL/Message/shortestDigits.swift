import Foundation

func shortestDigits(_ magnitude: Double) -> (digits: String, point: Int) {
    let scientific = magnitude.description.split(separator: "e")
    let mantissa = scientific[0].split(separator: ".")
    let whole = mantissa[0] == "0" ? "" : String(mantissa[0])
    let all = whole + (mantissa.dropFirst().first ?? "")
    let exponent = scientific.dropFirst().first.map { Int($0)! } ?? 0

    return (all.trimmingCharacters(in: ["0"]), whole.count - all.prefix { $0 == "0" }.count + exponent)
}
