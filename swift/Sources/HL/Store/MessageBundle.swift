struct MessageBundle: Codable, Sendable {
    let builtAt: String
    let messages: [String: String]
}
