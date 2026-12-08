import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import type { Env } from "../../types"
import { writeMessages } from "../../write"
import type { setInputSchema } from "../schemas"
import { writeResult } from "../write-result"

export async function setTool(
	env: Env,
	token: string,
	{ messages }: z.output<typeof setInputSchema>,
): Promise<CallToolResult> {
	return writeResult(env, await writeMessages(env, token, { kind: "set", messages }))
}
