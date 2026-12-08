import type { Budget } from "./budget"

export class BudgetSpent extends Error {
	constructor(readonly budget: Budget) {
		super("hl: this request used its subrequest budget")
	}
}
