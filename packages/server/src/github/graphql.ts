import type { z } from "zod"
import { githubApi } from "./github-api"
import { readJson } from "./read-json"
import { graphqlSchema } from "./schemas"

export async function graphql<T extends z.ZodType>(
	token: string,
	query: string,
	variables: Record<string, unknown>,
	schema: T,
): Promise<z.output<T>> {
	const body = JSON.stringify({ query, variables })
	const response = await githubApi(token, "/graphql", { method: "POST", body })
	const { data, errors } = await readJson(response, graphqlSchema)
	const messages = errors?.map((error) => error.message).join("; ")

	if (messages !== undefined) throw new Error(`GitHub GraphQL: ${messages}`)

	return schema.parse(data)
}
