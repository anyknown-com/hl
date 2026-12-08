import type { Child } from "hono/jsx"

export function Notice({ title, detail, children }: { title: string; detail: string; children: Child }) {
	return (
		<main class="notice">
			<h1>{title}</h1>
			<p>{detail}</p>
			{children}
		</main>
	)
}
