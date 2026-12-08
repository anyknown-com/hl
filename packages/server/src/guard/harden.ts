import { secure } from "./secure"

export function harden(response: Response): Response {
	const hardened = secure(response)

	hardened.headers.set("cache-control", "no-store")

	return hardened
}
