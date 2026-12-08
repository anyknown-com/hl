export function swiftString(text: string): string {
	return `"${text.replaceAll(/[\\"]/g, "\\$&")}"`
}
