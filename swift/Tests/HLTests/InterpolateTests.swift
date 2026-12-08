@testable import HL
import Testing

struct InterpolateTests {
    @Test func replacesNamedPlaceholders() {
        #expect(interpolate("Hi {name}, {count} new", ["name": "Sam", "count": "3"]) == "Hi Sam, 3 new")
    }

    @Test func replacesEveryOccurrence() {
        #expect(interpolate("{a}+{a}", ["a": "1"]) == "1+1")
    }

    @Test func keepsUnknownPlaceholders() {
        #expect(interpolate("Hi {name}", ["other": "x"]) == "Hi {name}")
    }

    @Test func leavesTheTemplateAloneWithoutVars() {
        #expect(interpolate("Hi {name}", [:]) == "Hi {name}")
    }

    @Test func doesNotExpandSubstitutedValues() {
        #expect(interpolate("{a} {b}", ["a": "{b}", "b": "B"]) == "{b} B")
    }

    @Test func toleratesStrayBraces() {
        #expect(interpolate("{ {name} }", ["name": "x"]) == "{ x }")
        #expect(interpolate("open {name", ["name": "x"]) == "open {name")
        #expect(interpolate("{{name}}", ["name": "x"]) == "{x}")
    }
}
