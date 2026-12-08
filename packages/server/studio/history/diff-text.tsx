import type { Run, Side } from "./types"

export function DiffText({ runs, side }: { runs: Run[]; side: Side }) {
	return (
		<>
			{runs.map(({ changed, tokens }) => {
				const text = tokens.map(({ kind, text: token, at }) =>
					kind === "text" ? (
						token
					) : (
						<span key={at} class={kind}>
							{token}
						</span>
					),
				)

				if (!changed) return text

				const at = tokens[0].at

				return side === "before" ? <del key={at}>{text}</del> : <ins key={at}>{text}</ins>
			})}
		</>
	)
}
