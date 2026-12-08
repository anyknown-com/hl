import { CALLBACK_PATH, WEBHOOK_PATH } from "../../src/constants.ts"
import { APP_NAME_MAX } from "./constants.ts"

type Options = { worker: string; owner: string; origin: string; redirectUrl: string }

export function appManifest({ worker, owner, origin, redirectUrl }: Options) {
	return {
		name: `${worker}-${owner}`.slice(0, APP_NAME_MAX),
		url: origin,
		hook_attributes: { url: `${origin}${WEBHOOK_PATH}` },
		redirect_url: redirectUrl,
		callback_urls: [`${origin}${CALLBACK_PATH}`],
		public: false,
		request_oauth_on_install: false,
		default_events: ["push"],
		default_permissions: { contents: "write", metadata: "read", members: "read" },
	}
}
