import { IV_BYTES } from "../constants"
import { tokenKey } from "./token-key"

export async function seal(secret: string, id: string, value: unknown): Promise<Uint8Array> {
	const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
	const params = { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(id) }
	const data = new TextEncoder().encode(JSON.stringify(value))
	const sealed = await crypto.subtle.encrypt(params, await tokenKey(secret), data)

	return new Uint8Array([...iv, ...new Uint8Array(sealed)])
}
