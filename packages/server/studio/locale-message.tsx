import { editorId } from "./editor-id"
import { Icon } from "./icon"
import { localeCaption } from "./locale-caption"
import { localeName } from "./locale-name"
import { MessageEditor } from "./message-editor"
import { MessageText } from "./message-text"
import type { Role } from "./types"

type Props = {
	locale: string
	role: Role
	text: string | undefined
	missing: boolean
	stale: boolean
	problems: string[]
	canEdit: boolean
	translates: boolean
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
	translates,
	saving,
	onInput,
}: Props) {
	const id = editorId(locale)
	const problemId = `${id}-problem`
	const editable = canEdit && role !== "translated"
	const caption = localeCaption(role, canEdit, translates)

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
				{stale && <span class="state stale">Stale</span>}
				{missing && <span class="state missing">Missing</span>}
				<span class="role">{caption}</span>
			</div>
			{editable && (
				<MessageEditor
					id={id}
					text={text ?? ""}
					saving={saving}
					problemId={problems.length > 0 ? problemId : undefined}
					onInput={onInput}
				/>
			)}
			{!editable && text !== undefined && (
				<p class="text">
					<MessageText text={text} />
				</p>
			)}
			{!editable && text === undefined && <p class="slot-text">Not translated yet</p>}
			{problems.length > 0 && (
				<p id={problemId} class="problem">
					<Icon name="alert" />
					<span>{problems.join(" ")}</span>
				</p>
			)}
		</div>
	)
}
