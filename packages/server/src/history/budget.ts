import { BudgetSpent } from "./budget-spent"

export class Budget {
	#left: number
	readonly #parent: Budget | undefined

	constructor(total: number, parent?: Budget) {
		this.#left = total
		this.#parent = parent
	}

	spend(count = 1): void {
		if (count > this.#left) throw new BudgetSpent(this)

		this.#parent?.spend(count)
		this.#left -= count
	}
}
