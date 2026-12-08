import { splitKey } from "../project/split-key"

export function accessorPath(fullKey: string): string[] {
	const [namespace, key] = splitKey(fullKey)

	return [...namespace.split("/"), ...key.split(".")]
}
