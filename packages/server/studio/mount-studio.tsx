import { render } from "hono/jsx/dom"
import { Studio } from "./studio"
import { testCatalog } from "./test-catalog"
import type { Boot } from "./types"

export async function mountStudio(access: Boot["access"] = "write"): Promise<HTMLElement> {
	const root = document.createElement("div")

	document.body.replaceChildren(root)
	render(
		<Studio
			boot={{ login: "ana", access, repo: "acme/app", branch: "main", translates: true }}
			catalog={testCatalog}
		/>,
		root,
	)
	await settle()

	return root
}

export function settle(): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve))
}
