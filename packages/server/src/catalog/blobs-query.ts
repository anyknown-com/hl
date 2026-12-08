import { blobField } from "./blob-field"

export function blobsQuery(count: number): string {
	const indexes = [...Array(count).keys()]
	const params = indexes.map((index) => `$b${index}: GitObjectID!`).join(", ")

	return `query Blobs($owner: String!, $name: String!, ${params}) {
	repository(owner: $owner, name: $name) {
		${indexes.map(blobField).join("\n\t\t")}
	}
}`
}
