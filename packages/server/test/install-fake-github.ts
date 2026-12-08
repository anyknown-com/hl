import { vi } from "vitest"
import { FakeGitHub } from "./fake-github"

export function installFakeGitHub(): FakeGitHub {
	const fake = new FakeGitHub()

	vi.spyOn(globalThis, "fetch").mockImplementation(fake.fetch)

	return fake
}
