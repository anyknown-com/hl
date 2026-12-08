typealias MessageBranch = (selector: String, nodes: [MessageNode])

struct MessageBranches: Sendable {
    let branches: [MessageBranch]
    let other: [MessageNode]

    var argumentNames: [String] {
        branches.flatMap { $0.nodes.flatMap(\.argumentNames) }
    }

    func select(_ selector: String) -> [MessageNode] {
        branches.first { $0.selector == selector }?.nodes ?? other
    }

    func plural(_ number: Double, locale: String) -> [MessageNode] {
        let exact = "=" + javaScriptString(number)

        return branches.first { $0.selector == exact }?.nodes ?? select(PluralRules(locale: locale).category(for: number))
    }
}
