import type { Problem } from "../types"

export function problemLine({ file, key, issue }: Problem): string {
	return `${file}:${key}: ${issue}`
}
