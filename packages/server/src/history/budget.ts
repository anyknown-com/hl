import { BudgetSpent } from "./budget-spent"

export class Budget {
	#left: number

	constructor(total: number) {
		this.#left = total
	}

	spend(count = 1): void {
		if (count > this.#left) throw new BudgetSpent()

		this.#left -= count
	}
}
