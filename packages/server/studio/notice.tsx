import type { Child } from "hono/jsx"

export function Notice({ title, children }: { title: string; children: Child }) {
	return (
		<main class="notice">
			<h1>{title}</h1>
			{children}
		</main>
	)
}
