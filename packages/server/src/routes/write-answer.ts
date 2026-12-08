import type { Written } from "../write"

export type WriteAnswer = { status: 200 | 403 | 409 | 422 | 429; body: object }

export function writeAnswer(result: Written): WriteAnswer {
	const { job } = result

	if (result.status === "problems") return { status: 422, body: { problems: result.problems, job } }
	if (result.status === "conflict") return { status: 409, body: { error: "conflict" } }
	if (result.status === "limited") return { status: 429, body: { error: result.error } }
	if (result.status === "forbidden") return { status: 403, body: { error: "You cannot push to this repo." } }

	const { commit, url, translated } = result

	return { status: 200, body: { commit, url, translated, job } }
}
