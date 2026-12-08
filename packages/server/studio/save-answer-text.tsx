import { LOGIN_PATH } from "./constants"
import { jobPath } from "./jobs/job-path"
import { money } from "./jobs/money"
import { plural } from "./plural"
import type { SaveAnswer } from "./types"

const KEPT = "Your edits are still here; save again."

const TOO_MANY = "This server is getting too many saves. Wait a few minutes, then save again."

export function SaveAnswerText({ answer, repo }: { answer: SaveAnswer; repo: string }) {
	switch (answer.kind) {
		case "saved": {
			const counts = Object.values(answer.translated)
			const total = counts.reduce((sum, count) => sum + count, 0)

			return (
				<p>
					Saved in commit{" "}
					<a href={answer.url}>
						<code>{answer.commit.slice(0, 7)}</code>
					</a>
					. {total > 0 && `Translated ${plural(total, "message")} into ${plural(counts.length, "locale")}`}
					{answer.job !== undefined && ` for ${money(answer.job.cost)}`}
					{total > 0 && "; reload to see them. "}
					{answer.job !== undefined && <a href={jobPath(answer.job.id)}>Job details</a>}
				</p>
			)
		}
		case "problems":
			return (
				<div class="problem">
					<p>Not saved. The check found these problems:</p>
					<ul>
						{answer.problems.map(({ file, key, issue }) => (
							<li key={`${file} ${key} ${issue}`}>
								<code>{file}</code> {key}: {issue}
							</li>
						))}
					</ul>
				</div>
			)
		case "conflict":
			return <p class="problem">Not saved: the catalog changed on GitHub while saving. {KEPT}</p>
		case "refused":
			return <p class="problem">Not saved: GitHub refused the write. Saving needs push access to {repo}.</p>
		case "logged-out":
			return (
				<p class="problem">
					Not saved: your session ended. <a href={LOGIN_PATH}>Log in again</a> (unsaved edits are lost).
				</p>
			)
		case "unavailable":
			return (
				<p class="problem">
					Not saved: this server cannot save yet. Your edits stay in this tab until you reload.
				</p>
			)
		case "limited":
			return (
				<p class="problem">
					Not saved. {answer.error ?? TOO_MANY} Your edits stay in this tab until you reload.
				</p>
			)
		case "unreachable":
			return <p class="problem">Not saved: the server could not be reached. {KEPT}</p>
		case "failed":
			return (
				<p class="problem">
					Not saved: the server answered {answer.status}. {KEPT}
				</p>
			)
	}
}
