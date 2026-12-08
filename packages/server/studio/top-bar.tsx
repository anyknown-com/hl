import { Account } from "./account"
import { Icon } from "./icon"
import { SearchField } from "./search-field"
import type { Boot, Filter } from "./types"

type Props = {
	boot: Boot
	commit: string
	filter: Filter
	onFilter: (filter: Filter) => void
	onLogOut: () => void
}

export function TopBar({ boot, commit, filter, onFilter, onLogOut }: Props) {
	const github = `https://github.com/${boot.repo}`

	return (
		<header class="top-bar">
			<a class="skip" href="#keys">
				Skip to keys
			</a>
			<h1 class="brand">
				<span class="mark">hl</span> studio
			</h1>
			<p class="origin">
				<a class="repo" href={github}>
					{boot.repo}
				</a>
				<a class="ref" href={`${github}/tree/${boot.branch}`}>
					<Icon name="branch" />
					<span class="sr">branch </span>
					{boot.branch}
				</a>
				<a class="ref" href={`${github}/commit/${commit}`}>
					<Icon name="commit" />
					<span class="sr">read at commit </span>
					<code>{commit.slice(0, 7)}</code>
				</a>
			</p>
			<SearchField filter={filter} onFilter={onFilter} />
			<Account login={boot.login} access={boot.access} onLogOut={onLogOut} />
		</header>
	)
}
