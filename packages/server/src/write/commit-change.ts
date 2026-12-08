import { buildChange } from "./build-change"
import { commitBuilt } from "./commit-built"
import type { ChangeWrite, WriteResult } from "./types"

export function commitChange(write: ChangeWrite): Promise<WriteResult> {
	write.onStep?.({ step: "checking" })

	return commitBuilt(write, (base, project) => buildChange(write, base, project))
}
