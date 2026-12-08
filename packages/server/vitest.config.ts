import { cloudflareTest } from "@cloudflare/vitest-plugin"
import { defineConfig } from "vitest/config"

const rsa = { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }
const keys = (await crypto.subtle.generateKey({ ...rsa, hash: "SHA-256" }, true, ["sign"])) as CryptoKeyPair
const pkcs8 = new Uint8Array((await crypto.subtle.exportKey("pkcs8", keys.privateKey)) as ArrayBuffer)
const privateKey = `-----BEGIN PRIVATE KEY-----\n${btoa(String.fromCharCode(...pkcs8))}\n-----END PRIVATE KEY-----\n`

export default defineConfig({
	plugins: [
		cloudflareTest({
			wrangler: { configPath: "./wrangler.jsonc" },
			miniflare: {
				bindings: {
					ORIGIN: "https://hl.anyknown.com",
					REPO: "anyknown-com/loop",
					ALLOWED_LOGINS: ["listed"],
					PUBLISH_PROJECT: "app",
					PUBLISH_TARGET: "web",
					GITHUB_APP_ID: "1",
					GITHUB_CLIENT_ID: "client-id",
					GITHUB_CLIENT_SECRET: "client-secret",
					GITHUB_APP_PRIVATE_KEY: privateKey,
					GITHUB_WEBHOOK_SECRET: "webhook-secret-of-at-least-32-chars",
					TOKEN_KEY: "token-key-of-at-least-32-characters",
					ANTHROPIC_API_KEY: "anthropic-key",
				},
			},
		}),
	],
	test: { include: ["test/**/*.test.ts"] },
})
