type Batch = {
	targetLocale: string
	sourceLocale: string
	messages: { key: string; versions: Record<string, string> }[]
}

const event = (type: string, data: object) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`

export class FakeClaude {
	calls = 0

	fetch = async (request: Request): Promise<Response> => {
		const { messages } = await request.json<{ messages: { content: string }[] }>()
		const batch: Batch = JSON.parse(messages[0].content)

		const translation = batch.messages.map(({ key, versions }) => ({
			key,
			message: `${batch.targetLocale}: ${versions[batch.sourceLocale]}`,
		}))

		this.calls++

		return new Response(this.#stream(JSON.stringify({ messages: translation })), {
			headers: { "content-type": "text/event-stream" },
		})
	}

	#stream(text: string): string {
		const usage = { input_tokens: 1, output_tokens: 1 }
		const message = { id: "msg", type: "message", role: "assistant", model: "fake", content: [], usage }

		return [
			event("message_start", { message: { ...message, stop_reason: null, stop_sequence: null } }),
			event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }),
			event("content_block_delta", { index: 0, delta: { type: "text_delta", text } }),
			event("content_block_stop", { index: 0 }),
			event("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage }),
			event("message_stop", {}),
		].join("")
	}
}
