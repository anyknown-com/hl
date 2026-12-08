import Foundation

struct PluralRules: Sendable {
    private static let order = ["zero", "one", "two", "few", "many"]

    private static let byLocale: [String: PluralRules] = {
        let url = Bundle.module.url(forResource: "plurals", withExtension: "json")!
        let table = try! JSONDecoder().decode([String: [String: String]].self, from: Data(contentsOf: url))

        return table.mapValues(PluralRules.init)
    }()

    private let conditions: [(category: String, condition: PluralCondition)]

    init(locale: String) {
        let language = String(locale.prefix { $0 != "-" && $0 != "_" })

        self = Self.byLocale[locale] ?? Self.byLocale[language] ?? PluralRules([:])
    }

    private init(_ rules: [String: String]) {
        conditions = Self.order.compactMap { category in
            rules[category].map { (category, PluralCondition($0)) }
        }
    }

    func category(for number: Double) -> String {
        guard number.isFinite else { return "other" }

        let operands = pluralOperands(number)

        return conditions.first { $0.condition.holds(for: operands) }?.category ?? "other"
    }
}
