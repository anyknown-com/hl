public struct MessageSyntaxError: Error, Sendable {
    public let reason: String
    public let position: Int
}
