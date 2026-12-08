import { Account } from "./account"
import { Icon } from "./icon"
import { SearchField } from "./search-field"
import type { Boot, Filter, StudioView } from "./types"
import { ViewTabs } from "./view-tabs"

type Props = {
	boot: Boot
	commit: string
	filter: Filter
	view: StudioView
	onFilter: (filter: Filter) => void
	onView: (view: StudioView) => void
	onLogOut: () => void
}

export function TopBar({ boot, commit, filter, view, onFilter, onView, onLogOut }: Props) {
	const github = `https://github.com/${boot.repo}`

	return (
		<header class="top-bar">
			<a class="skip" href={`#${view}`}>
				Skip to {view}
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
			<ViewTabs view={view} filter={filter} onView={onView} />
			<SearchField filter={filter} onFilter={onFilter} />
			<Account login={boot.login} access={boot.access} onLogOut={onLogOut} />
		</header>
	)
}
