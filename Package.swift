// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "HL",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "HL", targets: ["HL"]),
    ],
    targets: [
        .target(name: "HL", path: "swift/Sources/HL"),
        .testTarget(
            name: "HLTests",
            dependencies: ["HL"],
            path: "swift/Tests/HLTests"
        ),
    ]
)
