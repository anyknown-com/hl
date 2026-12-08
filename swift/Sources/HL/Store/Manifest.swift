struct Manifest: Codable, Sendable {
    let builtAt: String
    let locales: [String: String]
}
