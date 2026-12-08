import Foundation
import HL
import Testing

struct AccessorTests {
    @Test func generatedAccessorsReadTheBundledText() throws {
        HLStore.shared.configure(
            project: "fixture",
            target: "apple",
            locales: ["zh-Hant", "en"],
            sourceLocale: "zh-Hant",
            fallbackLocale: "en",
            bundled: try #require(Bundle.module.url(forResource: "bundled", withExtension: nil))
        )

        HLStore.$override.withValue("en") {
            #expect(L.Root.firstDay == "First day")
            #expect(L.Root.Settings.title == "Settings")
            #expect(L.Root.days(count: 1) == "1 day")
            #expect(L.Root.greeting(period: "morning", name: "Ada") == "Good morning, Ada")
            #expect(L.Pass.Approvals.title == "Approvals")
            #expect(L.Pass.Approvals.waitingParts(name: "Ada") == [
                .literal("Waiting for "), .argument(name: "name", value: "Ada"), .literal(" to approve"),
            ])
            #expect(L.Root.Zone.get("Asia/Taipei") == "Taipei")
            #expect(L.Root.Zone.get("Europe/Paris") == nil)
        }
        HLStore.$override.withValue("zh-Hant") {
            #expect(L.Root.days(count: 2) == "2 天")
        }
    }
}
