import { once } from "node:events"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { DONE_PAGE } from "./constants.ts"

export async function receiveCode(state: string, page: (redirectUrl: string) => Promise<string>) {
	const server = createServer()

	server.listen(0, "127.0.0.1")
	await once(server, "listening")

	const host = `127.0.0.1:${(server.address() as AddressInfo).port}`
	const origin = `http://${host}`
	const body = await page(`${origin}/callback`)

	const received = new Promise<string>((resolve) => {
		server.on("request", (request, response) => {
			if (request.headers.host !== host) {
				response.writeHead(421).end()

				return
			}

			const url = new URL(request.url ?? "/", origin)
			const code = url.searchParams.get("code")

			response.setHeader("content-type", "text/html; charset=utf-8")

			if (url.pathname === "/callback" && code && url.searchParams.get("state") === state) {
				response.end(DONE_PAGE)
				resolve(code)

				return
			}

			response.end(body)
		})
	})

	return { url: `${origin}/`, code: received.finally(() => server.close()) }
}
