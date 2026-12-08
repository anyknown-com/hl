import { ICON_PATHS } from "./constants"
import type { IconName } from "./types"

export function Icon({ name }: { name: IconName }) {
	return (
		<svg class="icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
			<path d={ICON_PATHS[name]} />
		</svg>
	)
}
