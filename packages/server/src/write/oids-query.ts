export function oidsQuery(count: number): string {
	const indexes = [...Array(count).keys()]
	const params = indexes.map((index) => `$p${index}: String!`).join(", ")

	return `query Oids($owner: String!, $name: String!, ${params}) {
	repository(owner: $owner, name: $name) {
		${indexes.map((index) => `p${index}: object(expression: $p${index}) { oid }`).join("\n\t\t")}
	}
}`
}
