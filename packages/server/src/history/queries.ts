const LISTED = `fragment Listed on Commit {
	oid
	url
	committedDate
	message
	author { name user { login } }
	catalog: file(path: $catalog) { oid }
	build: file(path: $build) @include(if: $marked) { object { ... on Blob { text } } }
	parents(first: 1) { nodes { catalog: file(path: $catalog) { oid } } }
}`

export const HISTORY_QUERY = `query History($owner: String!, $name: String!, $start: GitObjectID!, $path: String!, $first: Int!, $after: String, $author: CommitAuthor, $catalog: String!, $build: String!, $marked: Boolean!) {
	repository(owner: $owner, name: $name) {
		object(oid: $start) {
			... on Commit {
				history(first: $first, after: $after, path: $path, author: $author) {
					pageInfo { hasNextPage endCursor }
					nodes { ...Listed }
				}
			}
		}
	}
}
${LISTED}`

export const COMMIT_QUERY = `query Commit($owner: String!, $name: String!, $sha: GitObjectID!, $catalog: String!, $build: String!, $marked: Boolean!) {
	repository(owner: $owner, name: $name) {
		object(oid: $sha) { ...Listed }
	}
}
${LISTED}`
