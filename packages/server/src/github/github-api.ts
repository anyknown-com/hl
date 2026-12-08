import { GITHUB_API, USER_AGENT } from "../constants"

type Init = { method?: string; body?: string; accept?: string }

export function githubApi(token: string, path: string, init: Init = {}): Promise<Response> {
	return fetch(`${GITHUB_API}${path}`, {
		method: init.method,
		body: init.body,
		headers: {
			accept: init.accept ?? "application/vnd.github+json",
			authorization: `Bearer ${token}`,
			"user-agent": USER_AGENT,
		},
	})
}
