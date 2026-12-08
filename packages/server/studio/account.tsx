import type { Boot } from "./types"

type Props = { login: string; access: Boot["access"]; onLogOut: () => void }

export function Account({ login, access, onLogOut }: Props) {
	return (
		<div class="account">
			<span class="avatar" aria-hidden="true">
				{login.slice(0, 1).toUpperCase()}
			</span>
			<p class="who">
				<span class="sr">Signed in as </span>
				<span class="login">{login}</span>
				<span class="access">{access === "write" ? "Can edit" : "Read only"}</span>
			</p>
			<button type="button" class="quiet" onClick={onLogOut}>
				Log out
			</button>
		</div>
	)
}
