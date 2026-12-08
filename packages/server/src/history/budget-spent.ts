export class BudgetSpent extends Error {
	constructor() {
		super("hl: this request used its subrequest budget")
	}
}
