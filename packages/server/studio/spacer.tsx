export function Spacer({ height, span }: { height: number; span: number }) {
	return (
		<tr class="spacer" aria-hidden="true" style={{ height }}>
			<td colspan={span} />
		</tr>
	)
}
