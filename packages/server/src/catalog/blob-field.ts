export function blobField(index: number): string {
	return `b${index}: object(oid: $b${index}) { ... on Blob { text isTruncated } }`
}
