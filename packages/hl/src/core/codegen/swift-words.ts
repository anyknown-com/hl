export function swiftWords(segment: string): string[] {
	return segment.split(/[^\p{L}\p{N}]+/u).filter((word) => word !== "")
}
