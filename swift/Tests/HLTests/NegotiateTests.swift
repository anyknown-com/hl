@testable import HL
import Testing

struct NegotiateTests {
    struct Case: Sendable, CustomTestStringConvertible {
        let candidates: [String]
        var supported = ["en", "zh-Hant", "zh-Hans", "ja"]
        let expected: String

        var testDescription: String { "\(candidates) in \(supported) → \(expected)" }
    }

    static let cases: [Case] = [
        Case(candidates: ["ja-JP"], expected: "ja"),
        Case(candidates: ["zh-TW"], expected: "zh-Hant"),
        Case(candidates: ["zh-HK"], expected: "zh-Hant"),
        Case(candidates: ["zh-MO"], expected: "zh-Hant"),
        Case(candidates: ["zh-Hant-TW"], expected: "zh-Hant"),
        Case(candidates: ["zh_Hant_HK"], expected: "zh-Hant"),
        Case(candidates: ["zh-CN"], expected: "zh-Hans"),
        Case(candidates: ["zh-SG"], expected: "zh-Hans"),
        Case(candidates: ["zh-Hans-CN"], expected: "zh-Hans"),
        Case(candidates: ["zh"], expected: "zh-Hant"),
        Case(candidates: ["zh"], supported: ["en", "zh-Hans"], expected: "zh-Hans"),
        Case(candidates: ["zh-HK"], supported: ["en", "zh-TW"], expected: "zh-TW"),
        Case(candidates: ["fr-FR", "*", "", "ja"], expected: "ja"),
        Case(candidates: ["fr-FR"], expected: "en"),
        Case(candidates: ["pt-PT"], supported: ["en", "pt-BR"], expected: "pt-BR"),
    ]

    @Test(arguments: cases)
    func negotiates(_ c: Case) {
        #expect(negotiate(candidates: c.candidates, supported: c.supported, fallback: "en") == c.expected)
    }
}
