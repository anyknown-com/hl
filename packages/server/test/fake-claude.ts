type Batch = {
	targetLocale: string
	sourceLocale: string
	messages: { key: string; versions: Record<string, string>; rejected?: string }[]
}

type Params = { messages: { content: string }[] }

type BatchRequest = { custom_id: string; params: Params }

type FakeBatch = { id: string; requests: BatchRequest[]; status: string; errored: Set<string> }

const event = (type: string, data: object) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`

const USAGE = {
	input_tokens: 1000,
	output_tokens: 100,
	cache_creation_input_tokens: 0,
	cache_read_input_tokens: 0,
}

const BATCHES = "/v1/messages/batches"

export class FakeClaude {
	calls = 0
	empty = new Set<string>()
	batches: FakeBatch[] = []
	canceled: string[] = []

	fetch = async (request: Request): Promise<Response> => {
		const { pathname } = new URL(request.url)
		const [id, action] = pathname.slice(BATCHES.length + 1).split("/")

		if (pathname === "/v1/messages") return this.#stream(await request.json<Params>())
		if (pathname === BATCHES) return this.#create(await request.json<{ requests: BatchRequest[] }>())
		if (action === "results") return this.#results(this.#batch(id))
		if (action === "cancel") return this.#cancel(this.#batch(id))

		return Response.json(this.#object(this.#batch(id)))
	}

	end(id: string, errored: string[] = []): void {
		const batch = this.#batch(id)

		batch.status = "ended"
		batch.errored = new Set(errored)
	}

	#text(params: Params): string {
		const batch: Batch = JSON.parse(params.messages[0].content)

		const messages = batch.messages.map(({ key, versions, rejected }) => ({
			key,
			message:
				this.empty.has(key) && rejected === undefined
					? ""
					: `${batch.targetLocale}: ${versions[batch.sourceLocale]}`,
		}))

		this.calls++

		return JSON.stringify({ messages })
	}

	#message(params: Params) {
		const content = [{ type: "text", text: this.#text(params) }]

		return {
			id: "msg",
			type: "message",
			role: "assistant",
			model: "fake",
			content,
			stop_reason: "end_turn",
			stop_sequence: null,
			usage: USAGE,
		}
	}

	#stream(params: Params): Response {
		const usage = USAGE
		const message = { id: "msg", type: "message", role: "assistant", model: "fake", content: [], usage }

		const body = [
			event("message_start", { message: { ...message, stop_reason: null, stop_sequence: null } }),
			event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }),
			event("content_block_delta", { index: 0, delta: { type: "text_delta", text: this.#text(params) } }),
			event("content_block_stop", { index: 0 }),
			event("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage }),
			event("message_stop", {}),
		].join("")

		return new Response(body, { headers: { "content-type": "text/event-stream" } })
	}

	#create({ requests }: { requests: BatchRequest[] }): Response {
		const batch = {
			id: `msgbatch_${this.batches.length}`,
			requests,
			status: "in_progress",
			errored: new Set<string>(),
		}

		this.batches.push(batch)

		return Response.json(this.#object(batch))
	}

	#results(batch: FakeBatch): Response {
		const lines = batch.requests.toReversed().map(({ custom_id, params }) => {
			const result = batch.errored.has(custom_id)
				? { type: "errored", error: { type: "error", error: { type: "api_error", message: "overloaded" } } }
				: { type: "succeeded", message: this.#message(params) }

			return JSON.stringify({ custom_id, result })
		})

		return new Response(`${lines.join("\n")}\n`, { headers: { "content-type": "application/binary" } })
	}

	#cancel(batch: FakeBatch): Response {
		batch.status = "canceling"
		this.canceled.push(batch.id)

		return Response.json(this.#object(batch))
	}

	#batch(id: string): FakeBatch {
		return this.batches.find((batch) => batch.id === id)!
	}

	#object({ id, requests, status, errored }: FakeBatch) {
		const ended = status === "ended"
		const failed = ended ? errored.size : 0

		return {
			id,
			type: "message_batch",
			processing_status: status,
			request_counts: {
				processing: ended ? 0 : requests.length,
				succeeded: ended ? requests.length - failed : 0,
				errored: failed,
				canceled: 0,
				expired: 0,
			},
			results_url: ended ? `https://api.anthropic.com${BATCHES}/${id}/results` : null,
			created_at: "2026-12-09T00:00:00Z",
			expires_at: "2026-12-10T00:00:00Z",
			ended_at: null,
			archived_at: null,
			cancel_initiated_at: null,
		}
	}
}
