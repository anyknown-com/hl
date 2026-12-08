import { readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { studioDocument } from "../../src/studio-document.ts"
import { sampleCatalog } from "./sample-catalog.ts"

const fetchShim = await readFile(new URL("preview-fetch.js", import.meta.url), "utf8")
const page = String(await studioDocument("preview", "write", "anyknown-com/loop"))
const out = join(tmpdir(), "hl-studio-preview.html")

const note = `<p class="preview-note">Preview with sample data. Saves never reach GitHub; they answer in turn: saved, check problems, conflict, not available yet. <a href="?as=reader">See it as a reader</a> or <a href="?">as a writer</a>.</p>`
const noteStyle = `<style>.preview-note{position:fixed;left:1rem;bottom:1rem;z-index:9;max-width:32rem;margin:0;padding:.5rem .75rem;border-radius:.5rem;background:#192130;color:#fff;font-size:.8125rem}.preview-note a{color:#c7d0ff}</style>`
const shim = `<script>const sampleCatalog = ${JSON.stringify(sampleCatalog)}\n${fetchShim}</script>`

await writeFile(
	out,
	page
		.replace("</head>", `${noteStyle}</head>`)
		.replace('<div id="studio">', `${note}${shim}<div id="studio">`),
)
process.stdout.write(`${out}\n`)
