final class MessageTable {
    let locale: String
    let builtAt: String
    private let messages: [String: String]
    private var parsed: [String: Message?] = [:]

    init(locale: String, bundle: MessageBundle) {
        self.locale = locale
        self.builtAt = bundle.builtAt
        self.messages = bundle.messages
    }

    func message(_ key: String) -> Message? {
        if let message = parsed[key] { return message }

        let message = messages[key].flatMap { try? Message($0) }
        parsed[key] = .some(message)

        return message
    }
}
