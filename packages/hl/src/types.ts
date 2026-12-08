import type { MessageArgs, MessagePart } from "./message"

export type Bundle = { builtAt: string; messages: Record<string, string> }

export type Manifest = {
	version: number
	published: string
	builtAt: string
	locales: Record<string, string>
}

export type Hl = {
	locale(): string
	setLocale(locale: string): Promise<void>
	format(key: string, args?: MessageArgs): string
	formatToParts(key: string, args?: MessageArgs): MessagePart[]
	has(key: string): boolean
	subscribe(listener: () => void): () => void
	refresh(): Promise<void>
}

export type HlOptions = {
	project: string
	target: string
	baseUrl?: string
	locales: readonly string[]
	sourceLocale: string
	fallbackLocale: string
	bundles: Record<string, () => Promise<Bundle>>
}

export type Layer = { builtAt: string; messages: Map<string, string> }

export type RemoteLayer = Layer & { hash: string }

export type StoredBundle = Bundle & { hash: string }

export type StoredManifest = { etag: string; manifest: Manifest }
