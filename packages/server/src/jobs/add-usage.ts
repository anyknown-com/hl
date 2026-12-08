import type { Usage } from "@anyknown/hl/core"
import { sumUsage } from "@anyknown/hl/core"
import { roundCost } from "./round-cost"
import type { Job, JobKind } from "./types"

export function addUsage(job: Job, usage: Usage, kind: JobKind): Pick<Job, "usage" | "cost"> {
	return { usage: sumUsage([job.usage, usage]), cost: job.cost + roundCost(usage, kind) }
}
