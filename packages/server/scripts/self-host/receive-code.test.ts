import { get } from "node:http"
import { describe, expect, it } from "vitest"
import { receiveCode } from "./receive-code.ts"

const status = (url: string, host: string) =>
	new Promise<number | undefined>((resolve, reject) => {
		get(url, { headers: { host } }, (response) => {
			response.resume()
			resolve(response.statusCode)
		}).on("error", reject)
	})

describe("receiveCode", () => {
	it("answers only a request whose Host is the local server itself", async () => {
		const local = await receiveCode("state", async () => "the manifest page")
		const { host, port } = new URL(local.url)

		expect(await status(local.url, `rebind.example:${port}`)).toBe(421)
		expect(await status(local.url, `localhost:${port}`)).toBe(421)
		expect(await status(local.url, host)).toBe(200)
		expect(await status(`${local.url}callback?code=c&state=state`, host)).toBe(200)
		expect(await local.code).toBe("c")
	})
})
