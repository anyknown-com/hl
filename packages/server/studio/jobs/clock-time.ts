const FORMAT = new Intl.DateTimeFormat("en", {
	month: "short",
	day: "numeric",
	hour: "2-digit",
	minute: "2-digit",
})

export function clockTime(at: number): string {
	return FORMAT.format(at)
}
