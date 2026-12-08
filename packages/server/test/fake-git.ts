import { gitOid } from "./git-oid"

type TreeEntry = { path: string; type: string; sha: string }

type Author = { name?: string; email?: string; date?: string }

type Commit = { tree: string; parents: string[]; date?: string; author?: Author; message?: string }

type Meta = Pick<Commit, "date" | "author" | "message">

type TreeBody = { base_tree: string; tree: { path: string; content?: string; sha?: string | null }[] }

type CommitBody = { tree: string; parents: string[]; author?: Author; message?: string }

export class FakeGit {
	head = ""
	beforeRefUpdate: (() => Promise<void>)[] = []
	#blobs = new Map<string, string>()
	#listings = new Map<string, TreeEntry[]>()
	#roots = new Map<string, Map<string, string>>()
	#commits = new Map<string, Commit>()

	files(commit = this.head): Map<string, string> {
		const found = this.#commits.get(commit)

		return found === undefined ? new Map() : this.#roots.get(found.tree)!
	}

	commitOf(sha: string): Commit | undefined {
		return this.#commits.get(sha)
	}

	blob(oid: string): string | undefined {
		return this.#blobs.get(oid)
	}

	listing(oid: string): TreeEntry[] | undefined {
		return this.#listings.get(oid)
	}

	async entries(oid: string): Promise<{ name: string; type: string; oid: string }[]> {
		const listing = this.#listings.get(oid) ?? []
		const files = listing.filter(({ path }) => !path.includes("/"))
		const dirs = [...new Set(listing.flatMap(({ path }) => (path.includes("/") ? [path.split("/")[0]] : [])))]

		const trees = await Promise.all(
			dirs.map(async (name) => {
				const under = listing
					.filter(({ path }) => path.startsWith(`${name}/`))
					.map((entry) => ({ ...entry, path: entry.path.slice(name.length + 1) }))

				const sha = await gitOid(`tree ${JSON.stringify(under)}`)

				this.#listings.set(sha, under)

				return { name, type: "tree", oid: sha }
			}),
		)

		return [...files.map(({ path, sha }) => ({ name: path, type: "blob", oid: sha })), ...trees]
	}

	firstParents(sha: string): string[] {
		const parent = this.#commits.get(sha)?.parents[0]

		return parent === undefined ? [sha] : [sha, ...this.firstParents(parent)]
	}

	async push(files: Record<string, string>, meta: Meta = {}): Promise<void> {
		const tree = await this.#root(new Map([...this.files(), ...Object.entries(files)]))

		this.head = await this.#commit({ tree, parents: this.head === "" ? [] : [this.head], ...meta })
	}

	async object(commit: string, path: string): Promise<{ oid: string } | null> {
		const files = this.files(commit)
		const text = files.get(path)

		if (text !== undefined) return { oid: await gitOid(text) }

		const under = [...files].filter(([file]) => file.startsWith(`${path}/`))

		if (under.length === 0) return null

		const shas = await Promise.all(under.map(([, content]) => gitOid(content)))

		const listing = under.map(([file], index) => ({
			path: file.slice(path.length + 1),
			type: "blob",
			sha: shas[index],
		}))

		const oid = await gitOid(`tree ${JSON.stringify(listing)}`)

		this.#listings.set(oid, listing)

		return { oid }
	}

	async createTree({ base_tree, tree }: TreeBody): Promise<string | undefined> {
		const files = new Map(this.#roots.get(base_tree))

		for (const { path, content, sha } of tree) {
			if (sha === null && !files.has(path)) return undefined

			if (sha === null) files.delete(path)
			else files.set(path, content ?? this.#blobs.get(sha!)!)
		}

		return this.#root(files)
	}

	async createCommit({ tree, parents, author, message }: CommitBody): Promise<string> {
		return this.#commit({ tree, parents, date: author?.date, author, message })
	}

	async updateRef(sha: string): Promise<boolean> {
		await this.beforeRefUpdate.shift()?.()

		if (this.#commits.get(sha)?.parents[0] !== this.head) return false

		this.head = sha

		return true
	}

	async #root(files: Map<string, string>): Promise<string> {
		const texts = [...files.values()]
		const oids = await Promise.all(texts.map(gitOid))
		const oid = await gitOid(`root ${JSON.stringify([...files].toSorted())}`)

		oids.forEach((blob, index) => this.#blobs.set(blob, texts[index]))
		this.#roots.set(oid, files)

		return oid
	}

	async #commit(commit: Commit): Promise<string> {
		const sha = await gitOid(`commit ${this.#commits.size} ${JSON.stringify(commit)}`)

		this.#commits.set(sha, commit)

		return sha
	}
}
