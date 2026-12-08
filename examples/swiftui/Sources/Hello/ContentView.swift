import HL
import SwiftUI

struct ContentView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 12) {
            Text(L.Home.title).font(.title)
            Text(L.Home.greeting(name: "Ada"))
            Button(L.Home.inbox(count: count)) { count += 1 }
            Picker("", selection: locale) {
                Text("English").tag("en")
                Text("Français").tag("fr")
            }
            .pickerStyle(.segmented)
            .fixedSize()
        }
        .padding(40)
    }

    private var locale: Binding<String> {
        Binding(
            get: { HLStore.shared.locale },
            set: { locale in Task { await HLStore.shared.setLocale(locale) } }
        )
    }
}
