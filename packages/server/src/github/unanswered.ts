export function unanswered(error: unknown): "retry" {
	// oxlint-disable-next-line no-console
	console.error("hl: GitHub did not answer the access check", error)

	return "retry"
}
