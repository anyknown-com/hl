import Foundation

struct Configuration {
    let project: String
    let locales: [String]
    let sourceLocale: String
    let fallbackLocale: String
    let bundled: URL?
    let remote: Remote?
    let defaults: UserDefaults

    var choiceKey: String { "hl.\(project).locale" }
}
