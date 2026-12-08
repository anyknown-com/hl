import type { Child } from "hono/jsx"
import { SIGNS } from "./constants"
import type { Side } from "./types"

type Props = { side: Side; label: string; useLabel: string | undefined; onUse: () => void; children: Child }

export function EditLine({ side, label, useLabel, onUse, children }: Props) {
	return (
		<p class={`edit-line ${side}`}>
			<span class="sign" aria-hidden="true">
				{SIGNS[side]}
			</span>
			<span class="edit-text">
				<span class="sr">{label}: </span>
				{children}
			</span>
			{useLabel !== undefined && (
				<button type="button" class="use" onClick={onUse}>
					Use this text<span class="sr"> {useLabel}</span>
				</button>
			)}
		</p>
	)
}
