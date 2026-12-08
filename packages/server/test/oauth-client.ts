export const REDIRECT_URI = "http://127.0.0.1:33418/callback"

export const CLIENT_NAME = "Test client"

export const clientMetadata = {
	client_name: CLIENT_NAME,
	redirect_uris: [REDIRECT_URI],
	grant_types: ["authorization_code", "refresh_token"],
	response_types: ["code"],
	token_endpoint_auth_method: "none",
}
