import { call, ORIGIN } from "./worker"

export function workerFetch(url: string | URL, init?: RequestInit): Promise<Response> {
	const { pathname, search } = new URL(url, ORIGIN)

	return call(`${pathname}${search}`, init)
}
