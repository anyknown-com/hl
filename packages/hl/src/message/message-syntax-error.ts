export class MessageSyntaxError extends Error {
	readonly position: number

	constructor(reason: string, position: number) {
		super(`${reason} at position ${position}`)
		this.name = "MessageSyntaxError"
		this.position = position
	}
}
