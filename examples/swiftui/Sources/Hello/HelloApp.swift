import HL
import SwiftUI

@main
struct HelloApp: App {
    init() {
        HLStore.shared.configure(
            project: "hello",
            target: "apple",
            baseURL: URL(string: "https://hl.example.com"),
            locales: ["en", "fr"],
            sourceLocale: "en",
            fallbackLocale: "en",
            bundled: Bundle.module.url(forResource: "bundled", withExtension: nil)!
        )
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .task { await HLStore.shared.refresh() }
        }
    }
}
