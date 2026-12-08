import Foundation

func fetch(_ url: URL, etag: String?, session: URLSession) async -> Fetched? {
    var request = URLRequest(url: url)
    request.cachePolicy = .reloadIgnoringLocalCacheData
    request.setValue(etag, forHTTPHeaderField: "If-None-Match")

    guard let (data, response) = try? await session.data(for: request), let http = response as? HTTPURLResponse else {
        return nil
    }

    switch http.statusCode {
    case 200: return .changed(data, etag: http.value(forHTTPHeaderField: "ETag"))
    case 304: return .unchanged
    default: return nil
    }
}
