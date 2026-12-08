import Foundation
import HL
import Testing

struct MessageFixture: Decodable, Sendable {
    struct Value: Decodable, Sendable {
        let value: MessageValue

        init(from decoder: Decoder) throws {
            let container = try decoder.singleValueContainer()

            if let number = try? container.decode(Double.self) {
                value = .number(number)
            } else {
                value = .string(try container.decode(String.self))
            }
        }
    }

    struct Part: Decodable, Sendable {
        let type: String
        let name: String?
        let value: String

        var part: MessagePart {
            type == "literal" ? .literal(value) : .argument(name: name ?? "", value: value)
        }
    }

    struct FormatCase: Decodable, Sendable, CustomTestStringConvertible {
        let locale: String
        let message: String
        let args: [String: Value]
        let expected: String
        let parts: [Part]?

        var testDescription: String { "\(locale) \(message) \(args.mapValues(\.value))" }
    }

    struct ParseErrorCase: Decodable, Sendable, CustomTestStringConvertible {
        let message: String

        var testDescription: String { message }
    }

    struct ArgNamesCase: Decodable, Sendable, CustomTestStringConvertible {
        let message: String
        let names: [String]

        var testDescription: String { message }
    }

    let format: [FormatCase]
    let parseErrors: [ParseErrorCase]
    let argNames: [ArgNamesCase]
}

let messageFixture: MessageFixture = {
    let url = URL(filePath: #filePath).deletingLastPathComponent().appending(path: "../../../fixtures/messages.json")
    let data = try! Data(contentsOf: url)

    return try! JSONDecoder().decode(MessageFixture.self, from: data)
}()

struct MessageFixtureTests {
    @Test(arguments: messageFixture.format)
    func formats(_ testCase: MessageFixture.FormatCase) throws {
        let message = try Message(testCase.message)
        let arguments = testCase.args.mapValues(\.value)

        #expect(message.format(arguments, locale: testCase.locale) == testCase.expected)

        if let parts = testCase.parts {
            #expect(message.formatToParts(arguments, locale: testCase.locale) == parts.map(\.part))
        }
    }

    @Test(arguments: messageFixture.parseErrors)
    func rejects(_ testCase: MessageFixture.ParseErrorCase) {
        #expect(throws: MessageSyntaxError.self) { try Message(testCase.message) }
    }

    @Test(arguments: messageFixture.argNames)
    func namesArguments(_ testCase: MessageFixture.ArgNamesCase) throws {
        #expect(try Message(testCase.message).argumentNames == testCase.names)
    }
}
