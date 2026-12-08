import { HASH_LENGTH } from "./constants"

export async function shortHash(text: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))

	return [...new Uint8Array(digest, 0, HASH_LENGTH / 2)]
		.map((byte) => byte.toString(16).padStart(2, "0"))
		.join("")
}
