import { IDENTIFIER } from "../constants"

export function propertyName(name: string): string {
	return IDENTIFIER.test(name) ? name : JSON.stringify(name)
}
