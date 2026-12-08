import { ROLE_LABELS } from "./constants"
import { editorId } from "./editor-id"
import { fieldValue } from "./field-value"
import { localeName } from "./locale-name"
import { StatusTags } from "./status-tags"
import type { Role } from "./types"

type Props = {
	locale: string
	role: Role
	text: string | undefined
	missing: boolean
	stale: boolean
	problems: string[]
	canEdit: boolean
	saving: boolean
	onInput: (text: string) => void
}

export function LocaleMessage({
	locale,
	role,
	text,
	missing,
	stale,
	problems,
	canEdit,
	saving,
	onInput,
}: Props) {
	const id = editorId(locale)
	const problemId = `${id}-problem`
	const editable = canEdit && role !== "translated"
	const caption = canEdit && role === "translated" ? "Translated on save" : ROLE_LABELS[role]

	const language = (
		<>
			{localeName(locale)} <span class="code">{locale}</span>
		</>
	)

	return (
		<div class={`message ${role}`}>
			<div class="message-head">
				{editable ? (
					<label for={id} class="language">
						{language}
					</label>
				) : (
					<span class="language">{language}</span>
				)}
				<span class="role">{caption}</span>
				<StatusTags missing={missing} stale={stale} problems={[]} />
			</div>
			{editable ? (
				<textarea
					id={id}
					rows={2}
					value={text ?? ""}
					readOnly={saving}
					aria-invalid={problems.length > 0 ? "true" : undefined}
					aria-describedby={problems.length > 0 ? problemId : undefined}
					onInput={(event) => onInput(fieldValue(event))}
				/>
			) : (
				<p class="text">{text}</p>
			)}
			{problems.length > 0 && (
				<p id={problemId} class="problem">
					{problems.join(" ")}
				</p>
			)}
		</div>
	)
}
