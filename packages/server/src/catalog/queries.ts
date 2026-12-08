export const HEAD_QUERY = `query Head($owner: String!, $name: String!, $ref: String!, $config: String!) {
	repository(owner: $owner, name: $name) {
		ref(qualifiedName: $ref) {
			target {
				... on Commit {
					oid
					tree { oid }
					file(path: $config) { oid object { ... on Blob { text } } }
				}
			}
		}
	}
}`

export const PATHS_QUERY = `query Paths($owner: String!, $name: String!, $catalog: String!, $lock: String!) {
	repository(owner: $owner, name: $name) {
		catalog: object(expression: $catalog) { oid }
		lock: object(expression: $lock) { oid }
	}
}`
