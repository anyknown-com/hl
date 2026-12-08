import { PLAIN_TEXT, QUOTE, SPACE, WORD } from "./constants"
import { MessageSyntaxError } from "./message-syntax-error"
import type { ChoiceNode, LiteralNode, MessageNode, PoundNode } from "./types"

export function parseMessage(source: string): MessageNode[] {
	let position = 0

	const syntaxError = (reason: string) => new MessageSyntaxError(reason, position)

	const read = (pattern: RegExp) => {
		pattern.lastIndex = position

		const match = pattern.exec(source)!

		position = pattern.lastIndex

		return match
	}

	const readWord = () => {
		read(SPACE)

		return read(WORD)[0]
	}

	const expect = (char: string) => {
		read(SPACE)

		if (source[position] !== char) throw syntaxError(`Expected "${char}"`)

		position++
	}

	const readQuote = () => {
		const [, quoted] = read(QUOTE)

		return quoted?.replaceAll("''", "'") ?? "'"
	}

	const atLiteralEnd = (pluralName?: string) => {
		const char = source.charAt(position)

		return char === "" || char === "{" || char === "}" || (char === "#" && pluralName !== undefined)
	}

	const readLiteral = (pluralName?: string): LiteralNode => {
		let value = ""

		while (!atLiteralEnd(pluralName)) value += source[position] === "'" ? readQuote() : read(PLAIN_TEXT)[0]

		return { type: "literal", value }
	}

	const readPound = (name: string): PoundNode => {
		position++

		return { type: "pound", name }
	}

	const readNodes = (pluralName?: string): MessageNode[] => {
		const nodes: MessageNode[] = []

		for (let char = source.charAt(position); char !== "" && char !== "}"; char = source.charAt(position)) {
			if (char === "{") nodes.push(readArgument())
			else if (char === "#" && pluralName !== undefined) nodes.push(readPound(pluralName))
			else nodes.push(readLiteral(pluralName))
		}

		return nodes
	}

	const readBranches = (pluralName?: string) => {
		const branches = new Map<string, MessageNode[]>()

		for (let selector = readWord(); selector !== ""; selector = readWord()) {
			expect("{")
			branches.set(selector, readNodes(pluralName))
			expect("}")
		}

		return branches
	}

	const readChoice = (name: string): ChoiceNode => {
		expect(",")

		const type = readWord()

		if (type !== "plural" && type !== "select") throw syntaxError(`Unknown argument type "${type}"`)

		expect(",")

		const branches = readBranches(type === "plural" ? name : undefined)
		const other = branches.get("other")

		if (other === undefined) throw syntaxError(`Missing "other" in "${name}"`)

		return { type, name, branches, other }
	}

	const readArgument = (): MessageNode => {
		position++

		const name = readWord()

		if (name === "") throw syntaxError("Expected an argument name")

		read(SPACE)

		const node: MessageNode = source[position] === "," ? readChoice(name) : { type: "argument", name }

		expect("}")

		return node
	}

	const nodes = readNodes()

	if (position < source.length) throw syntaxError('Unexpected "}"')

	return nodes
}
