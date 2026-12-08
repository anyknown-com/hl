import { Window } from "happy-dom"
import { CODE } from "./constants.ts"
import type { World } from "./types.ts"

export async function clickCreate(world: World, url: string): Promise<void> {
	const window = new Window({ settings: { disableJavaScriptEvaluation: true } })
	const document = new window.DOMParser().parseFromString(await (await fetch(url)).text(), "text/html")
	const action = document.querySelector("form")?.getAttribute("action") ?? ""
	const manifest = JSON.parse(document.querySelector("input[name=manifest]")?.getAttribute("value") ?? "")
	const state = new URL(action).searchParams.get("state")

	world.pages.push({ action, manifest })
	await window.happyDOM.close()
	await fetch(`${manifest.redirect_url}?code=${CODE}&state=${state}`)
}
