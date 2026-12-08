import { messageParts } from "./message-parts"

export function MessageText({ text }: { text: string }) {
	return (
		<>
			{messageParts(text).map(({ kind, text: part, at }) =>
				kind === "text" ? (
					part
				) : (
					<span key={at} class={kind}>
						{part}
					</span>
				),
			)}
		</>
	)
}
