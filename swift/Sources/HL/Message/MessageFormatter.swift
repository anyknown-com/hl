import Foundation

struct MessageFormatter {
    let arguments: [String: MessageValue]
    let locale: String

    func parts(_ nodes: [MessageNode]) -> [MessagePart] {
        nodes.flatMap(parts)
    }

    private func parts(_ node: MessageNode) -> [MessagePart] {
        switch node {
        case .literal(let text):
            [.literal(text)]
        case .argument(let name):
            [argument(name) { $0.stringValue }]
        case .pound(let name):
            [argument(name) { $0.doubleValue.formatted(decimalStyle(Locale(identifier: locale))) }]
        case .plural(let name, let branches):
            arguments[name].map { parts(branches.plural($0.doubleValue, locale: locale)) } ?? [missing(name)]
        case .select(let name, let branches):
            arguments[name].map { parts(branches.select($0.stringValue)) } ?? [missing(name)]
        }
    }

    private func argument(_ name: String, _ text: (MessageValue) -> String) -> MessagePart {
        arguments[name].map { .argument(name: name, value: text($0)) } ?? missing(name)
    }

    private func missing(_ name: String) -> MessagePart {
        .argument(name: name, value: "{\(name)}")
    }
}
