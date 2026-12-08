import { reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { Client, StreamableHTTPClientTransport, UnauthorizedError } from "@modelcontextprotocol/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Browser } from "./browser"
import type { FakeGitHub } from "./fake-github"
import { installFakes } from "./install-fakes"
import { logInToClient } from "./log-in-to-client"
import { TestOAuthClient } from "./test-oauth-client"
import { ORIGIN } from "./worker"
import { workerFetch } from "./worker-fetch"
import { config, writeFiles } from "./write-files"

let github: FakeGitHub

beforeEach(async () => {
	;({ github } = installFakes())
	github.members.add("ana")
	await github.push(writeFiles)
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const transport = (authProvider: TestOAuthClient) =>
	new StreamableHTTPClientTransport(new URL(`${ORIGIN}/mcp`), { authProvider, fetch: workerFetch })

const connect = async (decision?: string) => {
	const authProvider = new TestOAuthClient()
	const first = transport(authProvider)

	await expect(new Client({ name: "test", version: "1.0.0" }).connect(first)).rejects.toThrow(
		UnauthorizedError,
	)

	const code = github.person("ana", { push: true, pull: true })
	const redirect = await logInToClient(new Browser(), authProvider.authorizationUrl, code, decision)

	await first.finishAuth(redirect.searchParams)

	const client = new Client({ name: "test", version: "1.0.0" })

	await client.connect(transport(authProvider))

	return client
}

const callTool = async (client: Client, name: string, args: Record<string, unknown> = {}) => {
	const result = await client.callTool({ name, arguments: args })
	const [content] = result.content as { type: "text"; text: string }[]

	return { isError: result.isError, body: JSON.parse(content.text) }
}

const bucketJson = async (key: string) => (await env.PUBLIC_BUCKET.get(`app/web/${key}`))?.json()

describe("MCP end to end", () => {
	it("registers, consents, logs in with GitHub, then reads, sets and publishes through the tools", async () => {
		const client = await connect()
		const { tools } = await client.listTools()

		expect(tools.map(({ name }) => name)).toEqual(["search", "get", "check", "set", "remove", "publish"])

		const found = await callTool(client, "search", { text: "inbox" })

		expect(found.body).toMatchObject({ commit: github.commit, total: 1, entries: [{ key: "app.title" }] })

		const title = await callTool(client, "get", { key: "app.title" })

		expect(title.body).toMatchObject({
			human: ["en"],
			locales: ["en", "de"],
			entry: { messages: { en: "Inbox", de: "Posteingang" } },
		})

		const set = await callTool(client, "set", { messages: { "app.title": { en: "Mailbox" } } })

		expect(set).toEqual({
			isError: false,
			body: { commit: github.commit, url: expect.any(String), translated: { de: 1 } },
		})
		expect(github.writers).toEqual(["ana"])

		const published = await callTool(client, "publish")
		const built = JSON.parse(github.files.get("dist/build.json")!)
		const bundle = `v/${built.locales.de}/de.json`

		expect(published.body).toMatchObject({ status: "published", version: 1, commit: github.commit })
		expect(await bucketJson("manifest.json")).toEqual({ version: 1, published: expect.any(String), ...built })
		expect(await (await env.PUBLIC_BUCKET.get(`app/web/${bundle}`))?.text()).toBe(
			github.files.get(`dist/${bundle}`),
		)
		expect((await callTool(client, "publish")).body).toMatchObject({ status: "unchanged", version: 1 })
	})

	it("gives a connection the user allowed to read only the read tools", async () => {
		const client = await connect("read")
		const { tools } = await client.listTools()
		const set = client.callTool({ name: "set", arguments: { messages: { "app.title": { en: "x" } } } })

		expect(tools.map(({ name }) => name)).toEqual(["search", "get", "check"])
		await expect(set).rejects.toThrow("Tool set not found")
		expect(github.writers).toEqual([])
	})

	it("publishes under the server's project and refuses a bundle whose bytes do not match its hash", async () => {
		const client = await connect()

		await callTool(client, "set", { messages: { "app.title": { en: "Mailbox" } } })

		const bundle = `dist/v/${JSON.parse(github.files.get("dist/build.json")!).locales.de}/de.json`
		const bytes = github.files.get(bundle)!
		const forged = JSON.stringify({ ...JSON.parse(bytes), messages: { "app.title": "forged" } })

		await github.push({ "hl.config.json": JSON.stringify({ ...config, project: "other" }), [bundle]: forged })

		expect((await client.callTool({ name: "publish", arguments: {} })).isError).toBe(true)
		expect((await env.PUBLIC_BUCKET.list()).objects).toEqual([])

		await github.push({ [bundle]: bytes })

		expect((await callTool(client, "publish")).body).toMatchObject({ status: "published", version: 1 })
		expect((await env.PUBLIC_BUCKET.list({ prefix: "other/" })).objects).toEqual([])
		expect(await bucketJson("manifest.json")).toMatchObject({ version: 1 })
	})
})
