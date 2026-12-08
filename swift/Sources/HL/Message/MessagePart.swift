public enum MessagePart: Sendable, Equatable {
    case literal(String)
    case argument(name: String, value: String)

    public var value: String {
        switch self {
        case .literal(let value), .argument(_, let value): value
        }
    }
}
