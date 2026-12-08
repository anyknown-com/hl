import { catalogFile } from "./catalog-file"
import { editOf } from "./edit-of"
import { readTexts } from "./read-texts"
import type { FileVersions, KeyEdit } from "./types"

export function fileEdits({ path, before, after }: FileVersions): KeyEdit[] {
	const file = catalogFile(path)

	if (file === undefined) return []

	const [old, now] = [readTexts(file, before), readTexts(file, after)]
	const names = [...new Set([...Object.keys(old), ...Object.keys(now)])]

	return names.flatMap((name) => {
		const edit = editOf(old[name], now[name])

		return edit === undefined ? [] : [{ key: `${file.namespace}.${name}`, locale: file.locale, edit }]
	})
}
