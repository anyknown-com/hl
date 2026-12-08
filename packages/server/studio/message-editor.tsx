import { fieldValue } from "./field-value"
import { MessageText } from "./message-text"

type Props = {
	id: string
	text: string
	saving: boolean
	problemId: string | undefined
	onInput: (text: string) => void
}

export function MessageEditor({ id, text, saving, problemId, onInput }: Props) {
	return (
		<div class={text === "" ? "editor empty" : "editor"}>
			<div class="editor-marks" aria-hidden="true">
				<MessageText text={text} />{" "}
			</div>
			<textarea
				id={id}
				rows={1}
				value={text}
				readOnly={saving}
				spellcheck={false}
				aria-invalid={problemId === undefined ? undefined : "true"}
				aria-describedby={problemId}
				onInput={(event) => onInput(fieldValue(event))}
			/>
		</div>
	)
}
