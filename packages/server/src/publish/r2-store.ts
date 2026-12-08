import type { Store } from "@anyknown/hl/core"

export function r2Store(bucket: R2Bucket, prefix: string): Store {
	return {
		exists: async (key) => (await bucket.head(`${prefix}${key}`)) !== null,
		read: async (key) => (await bucket.get(`${prefix}${key}`))?.json(),
		write: async (key, body, cacheControl) => {
			const httpMetadata = { cacheControl, contentType: "application/json" }

			await bucket.put(`${prefix}${key}`, body, { httpMetadata })
		},
	}
}
