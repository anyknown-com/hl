export function fieldValue(event: Event): string {
	return (event.currentTarget as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value
}
