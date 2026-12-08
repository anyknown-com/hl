import { call } from "./worker"

export async function postToken(
	form: Record<string, string>,
): Promise<{ status: number; body: Record<string, string> }> {
	const response = await call("/oauth/token", { method: "POST", body: new URLSearchParams(form) })

	return { status: response.status, body: await response.json() }
}
