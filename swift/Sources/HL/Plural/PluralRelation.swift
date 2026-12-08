import Foundation

struct PluralRelation: Sendable {
    private let operand: String
    private let modulus: Double?
    private let isNegated: Bool
    private let ranges: [ClosedRange<Double>]

    init(_ source: String) {
        isNegated = source.contains("!=")
        let sides = source.components(separatedBy: isNegated ? "!=" : "=")
        let expression = sides[0].components(separatedBy: "%").map(Self.trimmed)
        operand = expression[0]
        modulus = expression.dropFirst().first.flatMap { Double($0) }
        ranges = sides[1].components(separatedBy: ",").map(Self.range)
    }

    func holds(for operands: [String: Double]) -> Bool {
        let value = operands[operand]!
        let reduced = modulus.map { value.truncatingRemainder(dividingBy: $0) } ?? value
        let isListed = reduced == reduced.rounded() && ranges.contains { $0.contains(reduced) }

        return isListed != isNegated
    }

    private static func range(_ source: String) -> ClosedRange<Double> {
        let bounds = source.components(separatedBy: "..").map { Double(trimmed($0))! }

        return bounds[0]...bounds[bounds.count - 1]
    }

    private static func trimmed(_ source: String) -> String {
        source.trimmingCharacters(in: .whitespaces)
    }
}
