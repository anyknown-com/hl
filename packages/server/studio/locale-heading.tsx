import { ROLE_LABELS } from "./constants"
import { localeName } from "./locale-name"
import type { Role } from "./types"

export function LocaleHeading({ locale, role }: { locale: string; role: Role }) {
	return (
		<span class="locale-heading">
			<span class="language">{localeName(locale)}</span> <span class="code">{locale}</span>{" "}
			<span class="role">{ROLE_LABELS[role]}</span>
		</span>
	)
}
