import Foundation
import os

/// Answers a session's requests from a queue of replies; an empty queue fails like being offline.
/// Each server tags its session with a header, so parallel tests never share replies.
final class StubServer: Sendable {
    struct Reply: Sendable {
        let status: Int
        var etag: String? = nil
        var body: String = ""
        /// Seconds before the reply lands, so a test can make responses arrive out of order.
        var delay: TimeInterval = 0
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
            guard var state = states[id] else { return nil }
            state.requests.append(request)
            let reply = state.replies.isEmpty ? nil : state.replies.removeFirst()
            states[id] = state
            return reply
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
        guard reply.delay > 0 else { return respond(reply, url) }

        let loading = Unchecked(value: self)
        DispatchQueue.global().asyncAfter(deadline: .now() + reply.delay) {
            loading.value.respond(reply, url)
        }
    }

    private func respond(_ reply: StubServer.Reply, _ url: URL) {
        let headers = reply.etag.map { ["ETag": $0] }
        let response = HTTPURLResponse(url: url, statusCode: reply.status, httpVersion: "HTTP/1.1", headerFields: headers)!
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data(reply.body.utf8))
        client?.urlProtocolDidFinishLoading(self)
    }

    override func stopLoading() {}
}

/// Carries the protocol instance to the delayed reply; its client accepts calls from any thread.
private struct Unchecked<Value>: @unchecked Sendable {
    let value: Value
}
