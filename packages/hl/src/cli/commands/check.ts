import { checkedProject } from "../project/checked-project"
import type { CliOptions } from "../types"

export function check(options: CliOptions): void {
	checkedProject(options.config)
}
