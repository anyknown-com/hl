import type { Bundle, Layer } from "./types"

export function toLayer(bundle: Bundle): Layer {
	return { builtAt: bundle.builtAt, messages: new Map(Object.entries(bundle.messages)) }
}
