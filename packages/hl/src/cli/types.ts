export type CliOptions = {
	config: string
	builtAt?: string
	locales?: string[]
	model?: string
	batchThreshold?: string
	target?: string
	to?: string
}

export type Store = {
	exists: (key: string) => Promise<boolean>
	read: (key: string) => Promise<unknown>
	write: (key: string, body: string, cacheControl: string) => Promise<void>
}
