import type {
	OAuthClientMetadata,
	OAuthClientProvider,
	StoredOAuthClientInformation,
	StoredOAuthTokens,
} from "@modelcontextprotocol/client"
import { clientMetadata, REDIRECT_URI } from "./oauth-client"

export class TestOAuthClient implements OAuthClientProvider {
	authorizationUrl = ""
	#client: StoredOAuthClientInformation | undefined
	#tokens: StoredOAuthTokens | undefined
	#verifier = ""

	get redirectUrl(): string {
		return REDIRECT_URI
	}

	get clientMetadata(): OAuthClientMetadata {
		return clientMetadata
	}

	clientInformation(): StoredOAuthClientInformation | undefined {
		return this.#client
	}

	saveClientInformation(client: StoredOAuthClientInformation): void {
		this.#client = client
	}

	tokens(): StoredOAuthTokens | undefined {
		return this.#tokens
	}

	saveTokens(tokens: StoredOAuthTokens): void {
		this.#tokens = tokens
	}

	redirectToAuthorization(url: URL): void {
		this.authorizationUrl = url.toString()
	}

	saveCodeVerifier(verifier: string): void {
		this.#verifier = verifier
	}

	codeVerifier(): string {
		return this.#verifier
	}
}
