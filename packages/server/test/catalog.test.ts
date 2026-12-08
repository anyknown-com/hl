import { reset } from "cloudflare:test"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { catalogFiles } from "./catalog-files"
import type { FakeGitHub } from "./fake-github"
import { installFakeGitHub } from "./install-fake-github"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { signedPush } from "./signed-push"
import { call } from "./worker"

let fake: FakeGitHub
let cookie: string

beforeEach(async () => {
	fake = installFakeGitHub()
	fake.members.add("ana")
	await fake.push(catalogFiles)
	cookie = sessionCookie(await logIn(fake.person("ana", { push: false, pull: true })))
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const read = async (path: string) =>
	(await call(path, { headers: { cookie } })).json<Record<string, unknown>>()

describe("catalog reads", () => {
	it("lists each key in every locale, with its description, missing and stale locales, and problems", async () => {
		const missing = { file: "i18n/de/app.json", key: "bye", issue: "missing" }

		expect(await read("/api/entries")).toEqual({
			commit: fake.commit,
			source: "en",
			human: ["en"],
			locales: ["en", "de"],
			problems: [missing],
			entries: [
				{ key: "app.bye", messages: { en: "Bye" }, missing: ["de"], stale: [], problems: [missing] },
				{
					key: "app.hello",
					description: "Greets the user",
					messages: { en: "Hello", de: "Hallo" },
					missing: [],
					stale: ["de"],
					problems: [],
				},
			],
		})

		expect((await read("/api/entries?stale=true&locale=de")).entries).toMatchObject([{ key: "app.hello" }])
		expect((await read("/api/entries/app.bye")).entry).toMatchObject({ key: "app.bye", missing: ["de"] })
	})

	it("reads no blob again when a new commit keeps the catalog tree ids", async () => {
		await read("/api/entries")
		await fake.push({ "README.md": "outside the catalog" })
		await signedPush()

		expect(await read("/api/entries")).toMatchObject({ commit: fake.commit })
		expect(fake.blobQueries).toBe(1)

		await fake.push({ "i18n/de/app.json": JSON.stringify({ hello: "Hallo", bye: "Tschüss" }) })
		await signedPush()

		expect((await read("/api/entries?missing=true")).entries).toEqual([])
		expect(fake.blobQueries).toBe(2)
	})
})
