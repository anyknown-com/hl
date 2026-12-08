import { useMemo, useState } from "hono/jsx/dom"
import { intervalRef } from "./interval-ref"
import { seconds } from "./jobs/seconds"

export function Elapsed({ since }: { since: number }) {
	const [now, setNow] = useState(since)
	const tick = useMemo(() => intervalRef(() => setNow(Date.now()), 1000), [])

	return (
		<span class="elapsed" ref={tick}>
			{seconds(now - since)}
		</span>
	)
}
