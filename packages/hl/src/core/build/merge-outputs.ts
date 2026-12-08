import type { Output } from "../types"

export function mergeOutputs(outputs: Output[]): Output {
	return {
		files: new Map(outputs.flatMap(({ files }) => [...files])),
		owned: outputs.flatMap(({ owned }) => owned),
	}
}
