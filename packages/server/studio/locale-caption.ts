import { ROLE_LABELS } from "./constants"
import type { Role } from "./types"

export function localeCaption(role: Role, canEdit: boolean, translates: boolean): string {
	if (!canEdit || role !== "translated") return ROLE_LABELS[role]

	return translates ? "Translated on save" : "Translation is off"
}
