import { SET_NAME_ID } from "./constants"

export function SaveLocaleSet({ onSave }: { onSave: (name: string) => void }) {
	const submit = (event: Event) => {
		const form = event.currentTarget as HTMLFormElement
		const name = String(new FormData(form).get("name")).trim()

		event.preventDefault()

		if (name === "") return

		onSave(name)
		form.reset()
	}

	return (
		<form class="picker-group save-set" onSubmit={submit}>
			<label for={SET_NAME_ID}>Save these languages as a set</label>
			<div class="save-set-row">
				<input id={SET_NAME_ID} name="name" required autocomplete="off" />
				<button type="submit">Save</button>
			</div>
		</form>
	)
}
