import { bundleSchema } from "../schemas"

export function isBundle(body: string): boolean {
	try {
		return bundleSchema.safeParse(JSON.parse(body)).success
	} catch {
		return false
	}
}
