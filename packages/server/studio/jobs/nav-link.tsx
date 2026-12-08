import type { Child } from "hono/jsx"
import { plainClick } from "../plain-click"

type Props = { href: string; class?: string; onNavigate: (path: string) => void; children: Child }

export function NavLink({ href, onNavigate, children, ...rest }: Props) {
	const click = (event: MouseEvent) => {
		if (!plainClick(event)) return

		event.preventDefault()
		onNavigate(href)
	}

	return (
		<a href={href} class={rest.class} onClick={click}>
			{children}
		</a>
	)
}
