struct StoredManifest: Codable, Sendable {
    let etag: String?
    let manifest: Manifest
}
