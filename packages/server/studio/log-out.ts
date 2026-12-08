import { JSON_HEADERS } from "./constants"

export async function logOut(): Promise<void> {
	await fetch("/api/logout", { method: "POST", headers: JSON_HEADERS, body: "{}" })
}
