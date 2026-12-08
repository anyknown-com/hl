import Foundation

struct Remote: Sendable {
    let root: URL
    let session: URLSession
    let directory: URL

    func stored(_ locale: String) -> StoredBundle? {
        read(locale)
    }

    func update(_ locale: String, bundledAt builtAt: String) async -> RemoteUpdate? {
        guard let manifest = await manifest() else { return nil }

        guard isNotOlder(manifest.builtAt, than: builtAt), let hash = manifest.locales[locale] else { return drop(locale) }

        guard hash != stored(locale)?.hash,
              case .changed(let data, _)? = await fetch(root.appending(path: "v/\(hash)/\(locale).json"), etag: nil, session: session),
              let bundle = try? JSONDecoder().decode(MessageBundle.self, from: data)
        else { return nil }

        write(StoredBundle(hash: hash, bundle: bundle), locale)

        return .apply(bundle)
    }

    private func drop(_ locale: String) -> RemoteUpdate? {
        (try? FileManager.default.removeItem(at: file(locale))).map { .drop }
    }

    private func manifest() async -> Manifest? {
        let cached: StoredManifest? = read("manifest")

        switch await fetch(root.appending(path: "manifest.json"), etag: cached?.etag, session: session) {
        case .changed(let data, let etag)?:
            let manifest = try? JSONDecoder().decode(Manifest.self, from: data)
            manifest.map { write(StoredManifest(etag: etag, manifest: $0), "manifest") }

            return manifest
        case .unchanged?:
            return cached?.manifest
        case nil:
            return nil
        }
    }

    private func read<Value: Decodable>(_ name: String) -> Value? {
        (try? Data(contentsOf: file(name))).flatMap { try? JSONDecoder().decode(Value.self, from: $0) }
    }

    private func write(_ value: some Encodable, _ name: String) {
        try? FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        try? JSONEncoder().encode(value).write(to: file(name), options: .atomic)
    }

    private func file(_ name: String) -> URL {
        directory.appending(path: "\(name).json")
    }
}
