import { spawn } from "node:child_process"
import { OPENERS } from "./constants.ts"

export function openBrowser(url: string): void {
	const opener = spawn(OPENERS[process.platform] ?? "xdg-open", [url], { stdio: "ignore", detached: true })

	opener.on("error", () => undefined)
	opener.unref()
}
