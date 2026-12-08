import type { Problem } from "./types"

export function problemLocale({ file }: Problem, locales: string[]): string | undefined {
	return file.split("/").find((part) => locales.includes(part))
}
