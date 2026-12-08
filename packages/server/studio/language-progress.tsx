import { percent } from "./percent"
import { plural } from "./plural"
import type { Progress } from "./types"

type Props = { progress: Progress; total: number; source: boolean }

export function LanguageProgress({ progress: { missing, stale }, total, source }: Props) {
	const done = total - missing - stale
	const width = (count: number) => ({ width: `${(count / Math.max(total, 1)) * 100}%` })
	const detail = `${plural(done, "translated message")}, ${stale.toLocaleString("en")} stale, ${missing.toLocaleString("en")} missing`

	return (
		<>
			<span class="percent">{source ? "Source" : `${percent(done, total)}%`}</span>
			<span class="bar" title={detail} aria-hidden="true">
				<span class="done" style={width(done)} />
				<span class="stale" style={width(stale)} />
			</span>
			<span class="sr">{detail}</span>
		</>
	)
}
