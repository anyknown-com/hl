enum MessageNode: Sendable {
    case literal(String)
    case argument(String)
    case pound(String)
    case plural(String, MessageBranches)
    case select(String, MessageBranches)

    var argumentNames: [String] {
        switch self {
        case .literal, .pound: []
        case .argument(let name): [name]
        case .plural(let name, let branches), .select(let name, let branches): [name] + branches.argumentNames
        }
    }
}
