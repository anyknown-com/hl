export function money(usd: number): string {
	const digits = usd > 0 && usd < 0.1 ? 4 : 2

	return `$${usd.toLocaleString("en", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}
