import { readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { studioDocument } from "../../src/studio-document.ts"
import { sampleCatalog } from "./sample-catalog.ts"
import { sampleHistory } from "./sample-history.ts"
import { sampleEvents, sampleJobs, samplePreview } from "./sample-jobs.ts"

const fetchShim = await readFile(new URL("preview-fetch.js", import.meta.url), "utf8")
const page = String(await studioDocument("preview", "preview", "write", "anyknown-com/loop", "main", true))
const out = join(tmpdir(), "hl-studio-preview.html")

const note = `<p class="preview-note">Preview with sample data. Saves never reach GitHub; they answer in turn: saved, check problems, conflict, not available yet. <a href="?as=reader">See it as a reader</a> or <a href="?">as a writer</a>.</p>`
const noteStyle = `<style>.preview-note{position:fixed;left:.75rem;bottom:.75rem;z-index:40;max-width:13rem;margin:0;padding:.5rem .625rem;border-radius:6px;border:1px solid oklch(0.4 0.01 265);background:oklch(0.235 0.008 265);color:oklch(0.96 0 0);font:400 .75rem/1.45 system-ui,sans-serif;box-shadow:0 4px 16px -4px oklch(0 0 0/.3)}.preview-note a{color:oklch(0.82 0.09 264);text-decoration:underline}</style>`
const jobs = { jobs: sampleJobs, events: sampleEvents, preview: samplePreview }
const samples = `const sampleCatalog = ${JSON.stringify(sampleCatalog)}\nconst sampleHistory = ${JSON.stringify(sampleHistory)}\nconst sampleJobs = ${JSON.stringify(jobs)}`
const shim = `<script>${samples}\n${fetchShim}</script>`

await writeFile(
	out,
	page
		.replace("</head>", `${noteStyle}</head>`)
		.replace('<div id="studio">', `${note}${shim}<div id="studio">`),
)
process.stdout.write(`${out}\n`)
