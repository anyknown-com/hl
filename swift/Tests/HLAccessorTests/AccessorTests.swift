import Foundation
import HL
import Testing

struct AccessorTests {
    @Test func accessorsReadTheBundledTextBeforeConfigureAndYieldToIt() async throws {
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

        let suite = "AccessorTests-\(UUID().uuidString)"

        HLStore.shared.configure(
            project: "fixture",
            target: "apple",
            baseURL: URL(string: "https://hl.test"),
            locales: ["zh-Hant", "en"],
            sourceLocale: "zh-Hant",
            fallbackLocale: "en",
            bundled: try #require(Bundle.module.url(forResource: "bundled", withExtension: nil)),
            session: RemoteStub.session,
            cache: FileManager.default.temporaryDirectory.appending(path: suite),
            defaults: try #require(UserDefaults(suiteName: suite))
        )

        await HLStore.shared.setLocale("en")

        #expect(L.Root.firstDay == "Day one")
        #expect(L.Root.Settings.title == "Settings")
    }
}
