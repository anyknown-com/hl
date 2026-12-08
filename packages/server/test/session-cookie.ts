export function sessionCookie(response: Response): string {
	const cookie = response.headers.getSetCookie().find((value) => value.startsWith("__Host-hl-session="))

	return cookie?.split(";")[0] ?? ""
}
