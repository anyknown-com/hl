export function newVerifier(): string {
	return `${crypto.randomUUID()}${crypto.randomUUID()}`
}
