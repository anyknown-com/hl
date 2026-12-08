import { call } from "./worker"

export async function logIn(code: string): Promise<Response> {
	const start = await call("/studio/login")
	const state = new URL(start.headers.get("location")!).searchParams.get("state")
	const cookie = start.headers.getSetCookie()[0].split(";")[0]

	return call(`/oauth/github/callback?code=${code}&state=${state}`, { headers: { cookie } })
}
