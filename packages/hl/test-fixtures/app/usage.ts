import type { Hl } from "@anyknown/hl"
import { createMessages } from "./dist/messages"

export function render(hl: Hl): string[] {
	const m = createMessages(hl)
	const parts = m.root.days.parts({ count: 2 })

	// @ts-expect-error count is a number
	m.root.days({ count: "2" })

	// @ts-expect-error greeting needs name
	m.root.greeting({ period: "morning" })

	return [
		m.root.firstDay,
		m.root.settings.title,
		m.root.days({ count: 2 }),
		m.root.greeting({ name: "Ada", period: "morning" }),
		m.pass.approvals.title,
		m.pass.approvals.waiting({ name: "Ada" }),
		m.root.zone.get("Asia/Taipei") ?? "",
		parts.map((part) => part.value).join(""),
	]
}
