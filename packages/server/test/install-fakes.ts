import { vi } from "vitest"
import { FakeClaude } from "./fake-claude"
import { FakeGitHub } from "./fake-github"

export function installFakes(): { github: FakeGitHub; claude: FakeClaude } {
	const github = new FakeGitHub()
	const claude = new FakeClaude()

	vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
		const request = new Request(input, init)

		return new URL(request.url).host === "api.anthropic.com" ? claude.fetch(request) : github.fetch(request)
	})

	return { github, claude }
}
