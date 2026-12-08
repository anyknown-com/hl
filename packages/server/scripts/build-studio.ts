import { mkdir, readFile, writeFile } from "node:fs/promises"
import { rolldown } from "rolldown"

const options = { input: "studio/main.tsx", tsconfig: "studio/tsconfig.json", platform: "browser" } as const
const names = ["base", "layout", "sidebar", "table", "panel", "picker", "history", "jobs"]
const types = "export declare const script: string\nexport declare const style: string\n"
const { output } = await (await rolldown(options)).generate({ format: "esm", minify: true })
const sheets = await Promise.all(names.map((name) => readFile(`studio/styles/${name}.css`, "utf8")))
const script = JSON.stringify(output[0].code)
const style = JSON.stringify(sheets.join("\n"))

await mkdir("dist", { recursive: true })
await writeFile("dist/studio.js", `export const script = ${script}\nexport const style = ${style}\n`)
await writeFile("dist/studio.d.ts", types)
