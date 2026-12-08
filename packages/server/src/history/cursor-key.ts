import { CURSOR_INFO } from "./constants"

const encode = (text: string) => new TextEncoder().encode(text)

export async function cursorKey(secret: string): Promise<CryptoKey> {
	const base = await crypto.subtle.importKey("raw", encode(secret), "HKDF", false, ["deriveKey"])
	const params = { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(), info: encode(CURSOR_INFO) }

	return crypto.subtle.deriveKey(params, base, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"])
}
