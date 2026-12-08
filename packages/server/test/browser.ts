import { call, ORIGIN } from "./worker"

export class Browser {
	#cookies = new Map<string, string>()

	async go(url: string | URL, init: RequestInit = {}): Promise<Response> {
		const { pathname, search } = new URL(url, ORIGIN)
		const headers = new Headers(init.headers)

		headers.set("cookie", [...this.#cookies].map(([name, value]) => `${name}=${value}`).join("; "))

		const response = await call(`${pathname}${search}`, { ...init, headers })

		for (const cookie of response.headers.getSetCookie()) this.#keep(cookie)

		return response
	}

	#keep(cookie: string): void {
		const [name, value] = cookie.split(";")[0].split("=")

		if (value === "") this.#cookies.delete(name)
		else this.#cookies.set(name, value)
	}
}
