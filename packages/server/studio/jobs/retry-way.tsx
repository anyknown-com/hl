export function RetryWay({ batchId }: { batchId?: string }) {
	if (batchId === undefined) return <> directly.</>

	return (
		<>
			{" "}
			as Message Batch <code>{batchId}</code>.
		</>
	)
}
