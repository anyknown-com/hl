import Foundation

final class RemoteStub: URLProtocol {
    private static let bodies = [
        "/fixture/apple/manifest.json":
            #"{"version": 1, "published": "2026-12-02T00:00:00Z", "builtAt": "2026-12-02T00:00:00.000Z", "locales": {"en": "remote"}}"#,
        "/fixture/apple/v/remote/en.json": #"{"builtAt": "2026-12-02T00:00:00.000Z", "messages": {"root.firstDay": "Day one"}}"#,
    ]

    static var session: URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [RemoteStub.self]

        return URLSession(configuration: configuration)
    }

    override class func canInit(with request: URLRequest) -> Bool { true }

    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }

    override func startLoading() {
        let url = request.url!
        let body = Self.bodies[url.path]
        let response = HTTPURLResponse(url: url, statusCode: body == nil ? 404 : 200, httpVersion: nil, headerFields: nil)!

        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data((body ?? "").utf8))
        client?.urlProtocolDidFinishLoading(self)
    }

    override func stopLoading() {}
}
