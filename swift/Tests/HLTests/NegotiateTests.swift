import HL
import Testing

struct NegotiateTests {
    struct Case: Sendable, CustomTestStringConvertible {
        let candidates: [String]
        var supported = ["en", "zh-TW", "ja"]
        let expected: String

        var testDescription: String { "\(candidates) in \(supported) → \(expected)" }
    }

    static let cases: [Case] = [
        Case(candidates: ["en"], expected: "en"),
        Case(candidates: ["zh-TW"], expected: "zh-TW"),
        Case(candidates: ["ja"], expected: "ja"),
        Case(candidates: ["en-US"], expected: "en"),
        Case(candidates: ["en-GB"], expected: "en"),
        Case(candidates: ["ja-JP"], expected: "ja"),
        Case(candidates: ["zh-HK"], expected: "zh-TW"),
        Case(candidates: ["zh-MO"], expected: "zh-TW"),
        Case(candidates: ["zh-Hant"], expected: "zh-TW"),
        Case(candidates: ["zh-Hant-TW"], expected: "zh-TW"),
        Case(candidates: ["zh-Hant-HK"], expected: "zh-TW"),
        Case(candidates: ["zh-Hans-CN"], expected: "zh-TW"),
        Case(candidates: ["zh-CN"], expected: "zh-TW"),
        Case(candidates: ["zh"], expected: "zh-TW"),
        Case(candidates: ["fr-FR"], expected: "en"),
        Case(candidates: [], expected: "en"),
        Case(candidates: [""], expected: "en"),
        Case(candidates: ["fr", "ja"], expected: "ja"),
        Case(candidates: ["en-US", "zh-TW"], expected: "en"),
        Case(candidates: ["zh-tw"], expected: "zh-TW"),
        Case(candidates: ["zh_Hant_TW"], expected: "zh-TW"),
        Case(candidates: ["zh-HK"], supported: ["en", "zh"], expected: "zh"),
        Case(candidates: ["zh-HK"], supported: ["en", "zh-HK", "zh-TW"], expected: "zh-HK"),
        Case(candidates: ["zh-Hant-TW"], supported: ["en"], expected: "en"),
        Case(candidates: ["fr"], supported: [], expected: "en"),
        Case(candidates: ["zh-HK"], supported: ["en", "zh", "zh-TW"], expected: "zh-TW"),
        Case(candidates: ["zh-Hant-TW"], supported: ["zh", "zh-TW"], expected: "zh-TW"),
        Case(candidates: ["zh-HK"], supported: ["en", "zh-CN", "zh-TW"], expected: "zh-TW"),
        Case(candidates: ["zh-Hans-CN"], supported: ["en", "zh-TW", "zh-CN"], expected: "zh-CN"),
        Case(candidates: ["zh-SG"], supported: ["en", "zh-TW", "zh-CN"], expected: "zh-CN"),
        Case(candidates: ["en"], supported: ["en-US", "zh-TW"], expected: "en-US"),
        Case(candidates: ["pt-PT"], supported: ["en", "pt-BR"], expected: "pt-BR"),
        Case(candidates: ["en-AU", "zh-TW"], supported: ["en", "zh-TW"], expected: "en"),
        Case(candidates: ["*", "ja"], expected: "ja"),
    ]

    @Test(arguments: cases)
    func negotiates(_ c: Case) {
        #expect(negotiate(candidates: c.candidates, supported: c.supported, fallback: "en") == c.expected)
    }
}
