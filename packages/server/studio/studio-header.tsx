import type { Boot } from "./types"

type Props = { boot: Boot; commit: string; onLogOut: () => void }

export function StudioHeader({ boot: { login, access, repo }, commit, onLogOut }: Props) {
	return (
		<header class="masthead">
			<h1 class="brand">hl studio</h1>
			<p class="read-at">
				{repo}, read at commit{" "}
				<a href={`https://github.com/${repo}/commit/${commit}`}>
					<code>{commit.slice(0, 7)}</code>
				</a>
			</p>
			<p class="account">
				Signed in as {login}, <span class="access">{access === "write" ? "can edit" : "read-only"}</span>
			</p>
			<button type="button" onClick={onLogOut}>
				Log out
			</button>
		</header>
	)
}
