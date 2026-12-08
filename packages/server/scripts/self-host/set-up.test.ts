import { createPrivateKey } from "node:crypto"
import { readFile, stat } from "node:fs/promises"
import { join } from "node:path"
import { describe, expect, it, vi } from "vitest"
import {
	CLIENT_SECRET,
	CLOUDFLARE_TOKEN,
	CODE,
	TYPED_IN_WRANGLER,
	WEBHOOK_SECRET,
} from "./fakes/constants.ts"
import { fakeWorld } from "./fakes/fake-world.ts"
import { readConfig } from "./read-config.ts"
import { setUp } from "./set-up.ts"

const origin = "https://hl.acme-dev.workers.dev"

const readSecretsFile = async (dir: string) =>
	JSON.parse(await readFile(join(dir, "deploy/hl.secrets.json"), "utf8"))

describe("self-host", () => {
	it("posts exactly the manifest to the new-App page of the organization", async () => {
		const { world, deps } = await fakeWorld()

		await setUp(deps)

		expect(world.pages).toHaveLength(1)
		expect(world.pages[0].action).toMatch(
			/^https:\/\/github\.com\/organizations\/acme\/settings\/apps\/new\?state=[0-9a-f]{32}$/,
		)
		expect(world.pages[0].manifest).toStrictEqual({
			name: "hl-acme",
			url: origin,
			hook_attributes: { url: `${origin}/api/github/webhook` },
			redirect_url: expect.stringMatching(/^http:\/\/127\.0\.0\.1:\d+\/callback$/),
			callback_urls: [`${origin}/oauth/github/callback`],
			public: false,
			request_oauth_on_install: false,
			default_events: ["push"],
			default_permissions: { contents: "write", metadata: "read", members: "read" },
		})
	})

	it("keeps the App's credentials in a mode 600 file, with the key as PKCS#8, and puts them as secrets", async () => {
		const { world, deps } = await fakeWorld()

		await setUp(deps)

		const secrets = await readSecretsFile(world.dir)
		const { app, tokenKey } = secrets

		expect((await stat(join(world.dir, "deploy/hl.secrets.json"))).mode & 0o777).toBe(0o600)
		expect(app).toMatchObject({
			id: 42,
			slug: "hl-acme",
			clientId: "Iv1.client",
			clientSecret: CLIENT_SECRET,
		})
		expect(app.webhookSecret).toBe(WEBHOOK_SECRET)
		expect(app.privateKey).toMatch(/^-----BEGIN PRIVATE KEY-----\n/)
		expect(createPrivateKey(app.privateKey).export({ type: "pkcs1", format: "pem" })).toBe(world.pem)
		expect(Buffer.from(tokenKey, "base64")).toHaveLength(48)
		expect(Object.fromEntries(world.secrets)).toStrictEqual({
			GITHUB_CLIENT_SECRET: CLIENT_SECRET,
			GITHUB_APP_PRIVATE_KEY: app.privateKey,
			GITHUB_WEBHOOK_SECRET: WEBHOOK_SECRET,
			TOKEN_KEY: tokenKey,
			ANTHROPIC_API_KEY: TYPED_IN_WRANGLER,
		})
	})

	it("writes the instance config from the template, then deploys it", async () => {
		const { world, deps } = await fakeWorld()
		const template = await readFile(join(world.dir, "wrangler.jsonc"), "utf8")

		await setUp(deps)

		expect(await readFile(join(world.dir, "wrangler.jsonc"), "utf8")).toBe(template)
		expect(await readConfig(join(world.dir, "deploy/hl.jsonc"))).toMatchObject({
			name: "hl",
			main: "../src/index.ts",
			account_id: "account-1",
			workers_dev: true,
			vars: {
				BUNDLES: "worker",
				ORIGIN: origin,
				REPO: "acme/catalog",
				BRANCH: "main",
				CONFIG_PATH: "hl.config.json",
				PUBLISH_PROJECT: "app",
				PUBLISH_TARGET: "web",
				ALLOWED_LOGINS: ["octocat"],
				GITHUB_APP_ID: "42",
				GITHUB_CLIENT_ID: "Iv1.client",
			},
		})
		expect(world.builds).toBe(1)
		expect(world.commands.slice(0, 4)).toStrictEqual([
			"whoami --json",
			"auth token --json",
			"deploy -c deploy/hl.jsonc",
			"secret list -c deploy/hl.jsonc --format json",
		])
		expect(world.printed).toContain(`  claude mcp add --transport http hl ${origin}/mcp`)
	})

	it("skips the finished steps on a second run", async () => {
		const { world, deps } = await fakeWorld()

		await setUp(deps)

		for (const list of [world.asked, world.commands, world.opened]) list.splice(0)

		await setUp(deps)

		expect(world.asked).toStrictEqual(["Worker name"])
		expect(world.commands).toStrictEqual(["whoami --json", "secret list -c deploy/hl.jsonc --format json"])
		expect(world.opened).toStrictEqual([])
		expect(world.builds).toBe(1)
		expect(world.conversions).toBe(1)
	})

	it("keeps the manifest code in the mode 600 file before the exchange, and finishes the App with it on the next run", async () => {
		const { world, deps } = await fakeWorld()
		const path = join(world.dir, "deploy/hl.secrets.json")

		world.conversionDown = true
		await expect(setUp(deps)).rejects.toThrow("fetch failed")

		expect((await readSecretsFile(world.dir)).manifestCode).toStrictEqual({
			code: CODE,
			receivedAt: expect.any(Number),
		})
		expect((await stat(path)).mode & 0o777).toBe(0o600)

		world.conversionDown = false
		await setUp(deps)

		const secrets = await readSecretsFile(world.dir)

		expect(world.pages).toHaveLength(1)
		expect(world.conversions).toBe(1)
		expect(secrets.app).toMatchObject({ id: 42, slug: "hl-acme" })
		expect(secrets).not.toHaveProperty("manifestCode")
	})

	it("prints no secret", async () => {
		const { world, deps } = await fakeWorld()
		const stdout = vi.spyOn(process.stdout, "write").mockReturnValue(true)
		const stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true)

		await setUp(deps)
		await setUp(deps)

		const written = [...stdout.mock.calls, ...stderr.mock.calls].map(([chunk]) => String(chunk))

		vi.restoreAllMocks()

		const { app, tokenKey } = await readSecretsFile(world.dir)
		const output = [...world.printed, ...written].join("\n")
		const keyLines = [world.pem.split("\n")[1], app.privateKey.split("\n")[1]]

		for (const secret of [CLIENT_SECRET, WEBHOOK_SECRET, CLOUDFLARE_TOKEN, tokenKey, ...keyLines])
			expect(output).not.toContain(secret)
	})
})
