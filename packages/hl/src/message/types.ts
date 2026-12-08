export type LiteralNode = { type: "literal"; value: string }

export type ArgumentNode = { type: "argument"; name: string }

export type PoundNode = { type: "pound"; name: string }

export type ChoiceNode = {
	type: "plural" | "select"
	name: string
	branches: Map<string, MessageNode[]>
	other: MessageNode[]
}

export type MessageNode = LiteralNode | ArgumentNode | PoundNode | ChoiceNode

export type MessagePart = LiteralNode | { type: "argument"; name: string; value: string }

export type MessageArgs = Record<string, string | number>
