import { AUTHORIZE_PATH, REGISTER_PATH, STUDIO_PATH } from "../constants"

export const BASE_POLICY = "default-src 'none'; base-uri 'none'; frame-ancestors 'none'"

export const STRICT_TRANSPORT = "max-age=63072000; includeSubDomains"

export const ANONYMOUS_PATHS = [`${STUDIO_PATH}/login`, AUTHORIZE_PATH, REGISTER_PATH]

export const SECRET_MIN_LENGTH = 32
