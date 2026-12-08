// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Hello",
    platforms: [.macOS(.v14)],
    dependencies: [
        .package(path: "../.."),
    ],
    targets: [
        .executableTarget(
            name: "Hello",
            dependencies: [.product(name: "HL", package: "hl")],
            exclude: ["hl/v", "hl/build.json"],
            resources: [.copy("hl/bundled")]
        ),
    ]
)
