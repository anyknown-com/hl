import { gzipSync } from "node:zlib"
import { rolldown } from "rolldown"

const limit = 3072
const bundle = await rolldown({ input: "src/index.ts" })
const { output } = await bundle.generate({ format: "esm", minify: true })
const bytes = gzipSync(output[0].code).length

process.stdout.write(`core entry: ${bytes} B gzip, limit ${limit} B\n`)

if (bytes > limit) process.exitCode = 1
