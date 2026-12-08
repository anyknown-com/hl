import { createHash } from "node:crypto"
import { join } from "node:path"
import { HASH_LENGTH } from "../constants"
import type { Messages } from "../types"
import { writeFile } from "./write-file"

export function writeBundle(out: string, locale: string, builtAt: string, messages: Messages): string {
	const bytes = JSON.stringify({ builtAt, messages: Object.fromEntries(messages) })
	const hash = createHash("sha256").update(bytes).digest("hex").slice(0, HASH_LENGTH)

	writeFile(join(out, "v", hash, `${locale}.json`), bytes)
	writeFile(join(out, "bundled", `${locale}.json`), bytes)

	return hash
}
