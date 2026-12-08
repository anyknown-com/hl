import type { Vars, WranglerConfig } from "./types.ts"

type Fill = { vars: Partial<Vars>; accountId?: string; domain?: string }

export function fillConfig(config: WranglerConfig, { vars, accountId, domain }: Fill): WranglerConfig {
	const account = accountId ? { account_id: accountId } : {}
	const route = domain ? { workers_dev: false, routes: [{ pattern: domain, custom_domain: true }] } : {}

	return { ...config, ...account, ...route, vars: { ...config.vars, ...vars } }
}
