import { z } from "zod"
import { SECRET_MIN_LENGTH } from "./constants"

export const secretsSchema = z.object({
	TOKEN_KEY: z.string().min(SECRET_MIN_LENGTH),
	GITHUB_WEBHOOK_SECRET: z.string().min(SECRET_MIN_LENGTH),
	GITHUB_CLIENT_SECRET: z.string().min(1),
	GITHUB_APP_PRIVATE_KEY: z.string().min(1),
	ANTHROPIC_API_KEY: z.string().min(1),
})
