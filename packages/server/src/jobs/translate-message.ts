import type { Job } from "./types"

export function translateMessage({ translated, locales }: Job): string {
	return `hl: translate ${translated} ${translated === 1 ? "message" : "messages"} into ${locales.join(", ")}`
}
