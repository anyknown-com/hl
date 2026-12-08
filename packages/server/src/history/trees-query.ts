const field = (index: number) =>
	`t${index}: object(oid: $t${index}) { ... on Tree { entries { name type oid } } }`

export function treesQuery(count: number): string {
	const indexes = [...Array(count).keys()]
	const params = indexes.map((index) => `$t${index}: GitObjectID!`).join(", ")

	return `query Trees($owner: String!, $name: String!, ${params}) {
	repository(owner: $owner, name: $name) {
		${indexes.map(field).join("\n\t\t")}
	}
}`
}
