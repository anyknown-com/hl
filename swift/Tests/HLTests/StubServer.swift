import Foundation
import os

final class StubServer: Sendable {
    struct Reply: Sendable {
        let status: Int
        var etag: String? = nil
        var body: String = ""
    }

    private struct State {
        var replies: [Reply]
        var requests: [URLRequest] = []
    }

    private static let states = OSAllocatedUnfairLock<[String: State]>(initialState: [:])

    private let id = UUID().uuidString

    init(_ replies: [Reply] = []) {
        Self.states.withLock { $0[id] = State(replies: replies) }
    }

    var requests: [URLRequest] {
        Self.states.withLock { $0[id]?.requests ?? [] }
    }

    var session: URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [StubProtocol.self]
        configuration.httpAdditionalHeaders = ["X-Stub": id]

        return URLSession(configuration: configuration)
    }

    static func take(for request: URLRequest) -> Reply? {
        guard let id = request.value(forHTTPHeaderField: "X-Stub") else { return nil }

        return states.withLock { states in
            states[id]?.requests.append(request)

            return states[id]?.replies.isEmpty == false ? states[id]?.replies.removeFirst() : nil
        }
    }
}

final class StubProtocol: URLProtocol {
    override class func canInit(with request: URLRequest) -> Bool { true }

    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }

    override func startLoading() {
        guard let reply = StubServer.take(for: request), let url = request.url else {
            client?.urlProtocol(self, didFailWithError: URLError(.notConnectedToInternet))

            return
        }

        let headers = reply.etag.map { ["ETag": $0] }
        let response = HTTPURLResponse(url: url, statusCode: reply.status, httpVersion: "HTTP/1.1", headerFields: headers)!
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data(reply.body.utf8))
        client?.urlProtocolDidFinishLoading(self)
    }

    override func stopLoading() {}
}
