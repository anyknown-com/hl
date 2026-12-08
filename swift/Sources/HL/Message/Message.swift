public struct Message: Sendable {
    private let nodes: [MessageNode]

    public init(_ source: String) throws {
        nodes = try MessageParser.parse(source)
    }

    public var argumentNames: [String] {
        var seen: Set<String> = []

        return nodes.flatMap(\.argumentNames).filter { seen.insert($0).inserted }
    }

    public func format(_ arguments: [String: MessageValue], locale: String) -> String {
        formatToParts(arguments, locale: locale).map(\.value).joined()
    }

    public func formatToParts(_ arguments: [String: MessageValue], locale: String) -> [MessagePart] {
        MessageFormatter(arguments: arguments, locale: locale).parts(nodes).mergingLiterals
    }
}
