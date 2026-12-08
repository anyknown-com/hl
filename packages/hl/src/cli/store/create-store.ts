import { AwsClient } from "aws4fetch"
import { s3EnvSchema } from "../schemas"
import type { Store } from "../../core/types"

export function createStore(bucket: string, prefix: string): Store {
	const env = s3EnvSchema.parse(process.env)

	const client = new AwsClient({
		accessKeyId: env.AWS_ACCESS_KEY_ID,
		secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
		region: env.AWS_REGION,
		service: "s3",
	})

	const send = async (key: string, init: RequestInit) => {
		const response = await client.fetch(`${env.AWS_ENDPOINT_URL_S3}/${bucket}/${prefix}${key}`, init)

		if (response.ok || (response.status === 404 && init.method !== "PUT")) return response

		throw new Error(`${init.method} ${prefix}${key}: HTTP ${response.status} ${await response.text()}`)
	}

	return {
		exists: async (key) => (await send(key, { method: "HEAD" })).ok,
		read: async (key) => {
			const response = await send(key, { method: "GET" })

			return response.ok ? response.json() : undefined
		},
		write: async (key, body, cacheControl) => {
			const headers = { "Cache-Control": cacheControl, "Content-Type": "application/json" }

			await send(key, { method: "PUT", body, headers })
		},
	}
}
