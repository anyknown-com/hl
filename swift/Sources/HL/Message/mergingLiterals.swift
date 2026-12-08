extension [MessagePart] {
    var mergingLiterals: [MessagePart] {
        reduce(into: []) { parts, part in
            if case .literal(let next) = part, case .literal(let previous)? = parts.last {
                parts[parts.count - 1] = .literal(previous + next)
            } else {
                parts.append(part)
            }
        }
    }
}
