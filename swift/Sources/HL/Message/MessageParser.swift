struct MessageParser {
    private let scalars: [Unicode.Scalar]
    private var index = 0

    static func parse(_ source: String) throws -> [MessageNode] {
        var parser = MessageParser(scalars: Array(source.unicodeScalars))
        let nodes = try parser.nodes(pluralName: nil)

        guard parser.current == nil else { throw parser.error("Unexpected }") }

        return nodes
    }

    private init(scalars: [Unicode.Scalar]) {
        self.scalars = scalars
    }

    private var current: Unicode.Scalar? {
        index < scalars.count ? scalars[index] : nil
    }

    private mutating func nodes(pluralName: String?) throws -> [MessageNode] {
        var nodes: [MessageNode] = []

        while let scalar = current, scalar != "}" {
            nodes.append(try node(scalar, pluralName: pluralName))
        }

        return nodes
    }

    private mutating func node(_ scalar: Unicode.Scalar, pluralName: String?) throws -> MessageNode {
        switch (scalar, pluralName) {
        case ("{", _):
            return try placeholder()
        case ("#", let name?):
            index += 1

            return .pound(name)
        default:
            return .literal(text(inPlural: pluralName != nil))
        }
    }

    private mutating func text(inPlural: Bool) -> String {
        var text = ""

        while let scalar = current, scalar != "{", scalar != "}", !(inPlural && scalar == "#") {
            index += 1
            text += scalar == "'" ? quoted() : String(scalar)
        }

        return text
    }

    private mutating func quoted() -> String {
        guard let first = current, first == "'" || first == "{" || first == "}" else { return "'" }

        index += 1

        if first == "'" {
            return "'"
        }

        var text = String(first)

        while let scalar = current {
            index += 1

            if scalar == "'" {
                guard current == "'" else { break }

                index += 1
            }

            text.unicodeScalars.append(scalar)
        }

        return text
    }

    private mutating func placeholder() throws -> MessageNode {
        index += 1
        let name = word()

        guard !name.isEmpty else { throw error("Expected an argument name") }

        skipSpaces()
        let node = current == "," ? try choice(name) : .argument(name)
        try expect("}")

        return node
    }

    private mutating func choice(_ name: String) throws -> MessageNode {
        try expect(",")
        let kind = word()

        guard kind == "plural" || kind == "select" else { throw error("Unknown argument type \(kind)") }

        try expect(",")
        let branches = try branches(pluralName: kind == "plural" ? name : nil)

        guard let other = branches.first(where: { $0.selector == "other" })?.nodes else {
            throw error("Missing other in \(name)")
        }

        let choices = MessageBranches(branches: branches, other: other)

        return kind == "plural" ? .plural(name, choices) : .select(name, choices)
    }

    private mutating func branches(pluralName: String?) throws -> [MessageBranch] {
        var branches: [MessageBranch] = []
        var selector = word()

        while !selector.isEmpty {
            try expect("{")
            let branch = (selector: selector, nodes: try nodes(pluralName: pluralName))
            try expect("}")

            if let existing = branches.firstIndex(where: { $0.selector == selector }) {
                branches[existing] = branch
            } else {
                branches.append(branch)
            }

            selector = word()
        }

        return branches
    }

    private mutating func word() -> String {
        skipSpaces()
        let start = index

        while let scalar = current, !Self.isSpace(scalar), scalar != "{", scalar != "}", scalar != "," {
            index += 1
        }

        return String(String.UnicodeScalarView(scalars[start..<index]))
    }

    private mutating func expect(_ scalar: Unicode.Scalar) throws {
        skipSpaces()

        guard current == scalar else { throw error("Expected \(scalar)") }

        index += 1
    }

    private mutating func skipSpaces() {
        while let scalar = current, Self.isSpace(scalar) {
            index += 1
        }
    }

    private func error(_ reason: String) -> MessageSyntaxError {
        MessageSyntaxError(reason: reason, position: scalars[..<index].reduce(0) { $0 + UTF16.width($1) })
    }

    private static func isSpace(_ scalar: Unicode.Scalar) -> Bool {
        scalar == "\u{FEFF}" || (scalar.properties.isWhitespace && scalar != "\u{85}")
    }
}
