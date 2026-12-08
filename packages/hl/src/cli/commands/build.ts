import { catalogCommitTime } from "../build/catalog-commit-time"
import { writeTarget } from "../build/write-target"
import { checkedProject } from "../project/checked-project"
import { builtAtSchema } from "../schemas"
import type { CliOptions } from "../types"

export function build(options: CliOptions): void {
	const project = checkedProject(options.config)

	if (project === undefined) return

	const builtAt = builtAtSchema.parse(options.builtAt ?? catalogCommitTime(project.config.catalog))

	for (const target of Object.values(project.config.targets)) writeTarget(project, target, builtAt)
}
