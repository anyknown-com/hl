import Foundation

func isNotOlder(_ builtAt: String, than other: String) -> Bool {
    guard let date = isoDate(builtAt), let otherDate = isoDate(other) else { return false }

    return date >= otherDate
}

private func isoDate(_ text: String) -> Date? {
    let fractional = ISO8601DateFormatter()
    fractional.formatOptions = [.withInternetDateTime, .withFractionalSeconds]

    return fractional.date(from: text) ?? ISO8601DateFormatter().date(from: text)
}
