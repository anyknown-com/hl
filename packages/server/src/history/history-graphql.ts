import type { z } from "zod"
import { githubApi, readJson } from "../github"
import { FILE_FIELDS } from "./constants"
import { partialSchema } from "./schemas"

export async function historyGraphql<T extends z.ZodType>(
	token: string,
	query: string,
	variables: Record<string, unknown>,
	schema: T,
): Promise<z.output<T>> {
	const body = JSON.stringify({ query, variables })
	const response = await githubApi(token, "/graphql", { method: "POST", body })
	const { data, errors = [] } = await readJson(response, partialSchema)

	const missingFile = ({ type, path }: (typeof errors)[number]) =>
		type === "NOT_FOUND" && FILE_FIELDS.has(String(path?.at(-1)))

	const fatal = errors.filter((error) => !missingFile(error))

	if (fatal.length > 0) throw new Error(`GitHub GraphQL: ${fatal.map(({ message }) => message).join("; ")}`)

	return schema.parse(data)
}
