import Foundation

struct PluralCondition: Sendable {
    private let alternatives: [[PluralRelation]]

    init(_ source: String) {
        alternatives = source.components(separatedBy: " or ").map { alternative in
            alternative.components(separatedBy: " and ").map(PluralRelation.init)
        }
    }

    func holds(for operands: [String: Double]) -> Bool {
        alternatives.contains { relations in relations.allSatisfy { $0.holds(for: operands) } }
    }
}
