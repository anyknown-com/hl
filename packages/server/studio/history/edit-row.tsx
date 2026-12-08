import type { Child } from "hono/jsx"
import { MessageText } from "../message-text"
import { DiffText } from "./diff-text"
import { EditLine } from "./edit-line"
import { messageDiff } from "./message-diff"
import type { Edit, Side, TextUse } from "./types"

type Props = { label: Child; edit: Edit; use?: TextUse }

export function EditRow({ label, edit, use }: Props) {
	const diff = edit.kind === "changed" ? messageDiff(edit.before!, edit.after!) : undefined

	const labels = {
		before: edit.kind === "removed" ? "Removed" : "Before",
		after: edit.kind === "added" ? "Added" : "After",
	}

	const line = (side: Side) => {
		const text = edit[side]

		if (text === undefined) return undefined

		return (
			<EditLine
				side={side}
				label={labels[side]}
				useLabel={use?.allowed(text) === true ? use.label : undefined}
				onUse={() => use?.apply(text)}
			>
				{diff === undefined ? <MessageText text={text} /> : <DiffText runs={diff[side]} side={side} />}
			</EditLine>
		)
	}

	return (
		<div class={`edit ${edit.kind}`}>
			<span class="edit-label">{label}</span>
			<div class="edit-lines">
				{line("before")}
				{line("after")}
			</div>
		</div>
	)
}
