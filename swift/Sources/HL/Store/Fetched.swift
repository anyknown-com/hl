import Foundation

enum Fetched {
    case changed(Data, etag: String?)
    case unchanged
}
