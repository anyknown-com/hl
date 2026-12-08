export type Page = { action: string; manifest: Record<string, unknown> }

export type World = {
	dir: string
	pem: string
	asked: string[]
	printed: string[]
	commands: string[]
	opened: string[]
	pages: Page[]
	builds: number
	conversions: number
	conversionDown: boolean
	deployed: boolean
	installed: boolean
	secrets: Map<string, string>
}
