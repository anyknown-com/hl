import { buildFileSchema } from "./schemas"

export function builtAt(text: string | null | undefined): string | undefined {
	try {
		return buildFileSchema.safeParse(JSON.parse(text ?? "")).data?.builtAt
	} catch {
		return undefined
	}
}
