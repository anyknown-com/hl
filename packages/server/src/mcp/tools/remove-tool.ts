import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import type { Env } from "../../types"
import { writeMessages } from "../../write"
import type { removeInputSchema } from "../schemas"
import { writeResult } from "../write-result"

export async function removeTool(
	env: Env,
	token: string,
	{ keys }: z.output<typeof removeInputSchema>,
): Promise<CallToolResult> {
	return writeResult(env, await writeMessages(env, token, { kind: "remove", keys }))
}
