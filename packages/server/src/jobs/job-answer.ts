import type { CancelResult, PreviewResult, StartResult } from "./types"

type Answer = { status: 200 | 202 | 403 | 404 | 409 | 422 | 429; body: object }

export function jobAnswer(result: PreviewResult | StartResult | CancelResult): Answer {
	switch (result.status) {
		case "preview": {
			const { status: _, ...preview } = result

			return { status: 200, body: { preview } }
		}
		case "started":
			return { status: 202, body: { job: result.job } }
		case "canceled":
			return { status: 200, body: { job: result.job } }
		case "busy":
			return { status: 409, body: { error: "A bulk run is already running.", job: result.job } }
		case "forbidden":
			return { status: 403, body: { error: result.error } }
		case "missing":
			return { status: 404, body: { error: "There is no such job." } }
		case "invalid":
			return { status: 422, body: { error: result.error } }
		case "limited":
			return { status: 429, body: { error: result.error } }
	}
}
