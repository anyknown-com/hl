export class HistoryLimited extends Error {
	constructor() {
		super("You read a lot of new history in the last minute. Try again in a minute.")
	}
}
