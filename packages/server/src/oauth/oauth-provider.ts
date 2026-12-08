import { OAuthProvider } from "@cloudflare/workers-oauth-provider"
import { AUTHORIZE_PATH, MCP_PATH, MCP_SCOPES, REGISTER_PATH, TOKEN_PATH } from "../constants"
import { serveMcp } from "../mcp"
import type { Env } from "../types"
import { refreshGrant } from "./refresh-grant"

export function oauthProvider(env: Env, defaultHandler: ExportedHandler<Env>): OAuthProvider<Env> {
	return new OAuthProvider<Env>({
		apiRoute: MCP_PATH,
		apiHandler: serveMcp,
		defaultHandler,
		authorizeEndpoint: AUTHORIZE_PATH,
		tokenEndpoint: TOKEN_PATH,
		clientRegistrationEndpoint: REGISTER_PATH,
		scopesSupported: MCP_SCOPES,
		requiredScopes: MCP_SCOPES,
		resourceMetadata: {
			resource: `${env.ORIGIN}${MCP_PATH}`,
			authorization_servers: [env.ORIGIN],
			resource_name: "hl",
		},
		tokenExchangeCallback: refreshGrant,
	})
}
