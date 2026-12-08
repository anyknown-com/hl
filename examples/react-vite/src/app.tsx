import { useHl, useLocale } from "@anyknown/hl/react"
import { useState } from "react"
import { createMessages } from "./messages"

export function App() {
	const m = createMessages(useHl())
	const [locale, setLocale, locales] = useLocale()
	const [count, setCount] = useState(0)

	return (
		<main>
			<h1>{m.home.title}</h1>
			<p>{m.home.greeting({ name: "Ada" })}</p>
			<button onClick={() => setCount(count + 1)}>{m.home.inbox({ count })}</button>
			<select value={locale} onChange={(event) => setLocale(event.target.value)}>
				{locales.map((code) => (
					<option key={code}>{code}</option>
				))}
			</select>
		</main>
	)
}
