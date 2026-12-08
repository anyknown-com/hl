import { IV_BYTES } from "../constants"
import { tokenKey } from "./token-key"

export async function unseal(secret: string, id: string, sealed: ArrayBuffer): Promise<unknown> {
	const bytes = new Uint8Array(sealed)
	const iv = bytes.slice(0, IV_BYTES)
	const params = { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(id) }
	const data = await crypto.subtle.decrypt(params, await tokenKey(secret), bytes.slice(IV_BYTES))

	return JSON.parse(new TextDecoder().decode(data))
}
