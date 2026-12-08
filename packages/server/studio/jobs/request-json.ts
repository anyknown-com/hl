import { JSON_HEADERS } from "../constants"

export async function requestJson(path: string, body?: object): Promise<{ status: number; body: unknown }> {
	const init = body === undefined ? {} : { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(body) }
	const response = await fetch(path, init).catch(() => undefined)

	if (response === undefined) return { status: 0, body: undefined }

	return { status: response.status, body: await response.json().catch(() => undefined) }
}
