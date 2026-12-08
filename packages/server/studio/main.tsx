import { render } from "hono/jsx/dom"
import { LOGIN_PATH } from "./constants"
import { loadCatalog } from "./load-catalog"
import { Notice } from "./notice"
import { readBoot } from "./read-boot"
import { Studio } from "./studio"

const root = document.getElementById("studio")!
const loaded = await loadCatalog()
const reason = loaded === 0 ? "The server could not be reached." : `The server answered ${loaded}.`

if (loaded === 401) location.assign(LOGIN_PATH)
else if (typeof loaded === "number")
	render(
		<Notice title="The catalog could not be read" detail={reason}>
			<button type="button" onClick={() => location.reload()}>
				Reload
			</button>
		</Notice>,
		root,
	)
else render(<Studio boot={readBoot()} catalog={loaded} />, root)
