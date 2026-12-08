import { Icon } from "../icon"
import { DATE_FORMAT } from "./constants"
import { PublishedMark } from "./published-mark"
import type { HistoryActions, HistoryEntry } from "./types"

type Props = { entry: HistoryEntry; onAuthor: HistoryActions["onAuthor"] }

export function CommitMeta({ entry, onAuthor }: Props) {
	const { author, date, sha, url, published } = entry
	const login = author.login

	return (
		<p class="change-meta">
			{login !== undefined && onAuthor !== undefined ? (
				<button
					type="button"
					class="author"
					title={`Show only changes by ${login}`}
					onClick={() => onAuthor(login)}
				>
					{author.name}
				</button>
			) : (
				<span class="author">{author.name}</span>
			)}
			<time dateTime={date}>{DATE_FORMAT.format(new Date(date))}</time>
			<a class="ref" href={url}>
				<Icon name="commit" />
				<span class="sr">commit </span>
				<code>{sha.slice(0, 7)}</code>
			</a>
			<PublishedMark published={published} />
		</p>
	)
}
