import { FakeGit } from "./fake-git"

type Permissions = { push: boolean; pull: boolean; admin?: boolean }

type GraphqlBody = { query: string; variables: Record<string, string> }

type Listed = { catalog: string; build: string; marked?: boolean }

type HistoryVariables = Listed & {
	start: string
	path: string
	first: number
	after?: string
	author?: { id: string }
}

const json = (body: unknown, status = 200) => Response.json(body, { status })

const REPO = "/repos/anyknown-com/loop"

const split = (expression: string) => expression.split(":") as [string, string]

export class FakeGitHub {
	members = new Set<string>()
	memberStatus: number | undefined
	ids = new Map<string, number>()
	permissions = new Map<string, Permissions>()
	git = new FakeGit()
	writers: string[] = []
	blobQueries = 0
	headQueries = 0
	refreshes = 0
	truncatedTrees = false
	calls = 0
	#tokens = new Map<string, string>()
	#refreshTokens = new Map<string, string>()
	#issued = 0

	get commit(): string {
		return this.git.head
	}

	get files(): Map<string, string> {
		return this.git.files()
	}

	person(login: string, permissions?: Permissions): string {
		if (permissions !== undefined) this.permissions.set(login, permissions)

		return `code-${login}`
	}

	push(files: Record<string, string>, meta?: Parameters<FakeGit["push"]>[1]): Promise<void> {
		return this.git.push(files, meta)
	}

	fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
		const request = new Request(input, init)
		const path = new URL(request.url).pathname
		const login = this.#tokens.get(request.headers.get("authorization")?.replace("Bearer ", "") ?? "")
		const git = path.startsWith(`${REPO}/git/`) ? path.slice(`${REPO}/git/`.length) : undefined
		const person = this.#person(path) ?? this.#collaborator(path)

		this.calls++

		if (path === "/login/oauth/access_token") return this.#token(await request.formData())
		if (path === "/graphql") return this.#graphql(await request.json<GraphqlBody>())
		if (path === "/user") return this.#user(login)
		if (path === `${REPO}/installation`) return json({ id: 7 })
		if (path === "/app/installations/7/access_tokens") return this.#appToken()
		if (person !== undefined) return person
		if (git !== undefined) return this.#git(git, request, login)
		if (path === REPO) return this.#repo(login)

		return json({ message: `fake GitHub has no ${request.method} ${path}` }, 404)
	}

	async #git(path: string, request: Request, login: string | undefined): Promise<Response> {
		if (path.startsWith("trees/")) {
			return json({ tree: this.git.listing(path.slice("trees/".length)), truncated: this.truncatedTrees })
		}

		const body = await request.json<never>()

		if (path === "trees") {
			const sha = await this.git.createTree(body)

			return sha === undefined ? json({ message: "tree.sha is not a file" }, 422) : json({ sha }, 201)
		}

		if (path === "commits") {
			this.writers.push(login ?? "")

			return json({ sha: await this.git.createCommit(body) }, 201)
		}

		const moved = await this.git.updateRef((body as { sha: string }).sha)

		return moved ? json({}) : json({ message: "Update is not a fast forward" }, 422)
	}

	#user(login: string | undefined): Response {
		return login === undefined ? json({}, 401) : json({ login, id: this.ids.get(login) ?? 1, name: null })
	}

	#person(path: string): Response | undefined {
		const member = path.match(/^\/orgs\/anyknown-com\/members\/(.+)$/)?.[1]
		const user = path.match(/^\/users\/(.+)$/)?.[1]

		if (member !== undefined)
			return new Response(null, { status: this.memberStatus ?? (this.members.has(member) ? 204 : 404) })

		if (user !== undefined) return this.members.has(user) ? json({ node_id: `U_${user}` }) : json({}, 404)
	}

	#collaborator(path: string): Response | undefined {
		const id = path.match(/^\/user\/(\d+)$/)?.[1]
		const login = path.match(new RegExp(`^${REPO}/collaborators/(.+)/permission$`))?.[1]
		const known = [...this.permissions.keys()].find((name) => String(this.ids.get(name) ?? 1) === id)
		const permissions = login === undefined ? undefined : this.permissions.get(login)
		const permission = permissions?.admin ? "admin" : permissions?.push ? "write" : "read"

		if (id !== undefined) return known === undefined ? json({}, 404) : json({ login: known, id: Number(id) })
		if (login !== undefined && permissions === undefined) return json({}, 404)
		if (login !== undefined) return json({ permission, user: { login, id: this.ids.get(login) ?? 1 } })
	}

	#repo(login: string | undefined): Response {
		const permissions = login === undefined ? undefined : this.permissions.get(login)

		return permissions === undefined ? json({}, 404) : json({ permissions: { admin: false, ...permissions } })
	}

	#appToken(): Response {
		return json({ token: "ghs_app", expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString() })
	}

	#token(form: FormData): Response {
		const refresh = form.get("refresh_token")
		const code = String(form.get("code")).replace("code-", "")
		const login = refresh === null ? code : this.#refreshTokens.get(String(refresh))

		if (refresh !== null) this.refreshes++
		if (refresh !== null) this.#refreshTokens.delete(String(refresh))
		if (login === undefined) return json({ error: "bad_refresh_token" })

		const id = ++this.#issued

		this.#tokens.set(`ghu_${id}`, login)
		this.#refreshTokens.set(`ghr_${id}`, login)

		return json({
			access_token: `ghu_${id}`,
			refresh_token: `ghr_${id}`,
			expires_in: 28800,
			token_type: "bearer",
		})
	}

	async #graphql({ query, variables }: GraphqlBody): Promise<Response> {
		const name = query.match(/^query (\w+)/)?.[1]
		const objects = Object.entries(variables).filter(([key]) => /^[bp]\d+$/.test(key))

		if (name === "Head") {
			this.headQueries++

			return json({ data: { repository: { ref: { target: await this.#head(variables.config) } } } })
		}

		if (name === "History" || name === "Commit") return this.#commits(name, variables)

		if (name === "Trees") {
			const trees = Object.entries(variables).filter(([key]) => /^t\d+$/.test(key))

			const found = await Promise.all(
				trees.map(async ([key, oid]) => [key, { entries: await this.git.entries(oid) }]),
			)

			return json({ data: { repository: Object.fromEntries(found) } })
		}

		if (name === "Paths") {
			const [catalog, lock] = [variables.catalog, variables.lock].map(split)

			return json({
				data: {
					repository: { catalog: await this.git.object(...catalog), lock: await this.git.object(...lock) },
				},
			})
		}

		if (name === "Oids") {
			const found = await Promise.all(objects.map(([, expression]) => this.git.object(...split(expression))))

			return json({
				data: { repository: Object.fromEntries(objects.map(([key], index) => [key, found[index]])) },
			})
		}

		this.blobQueries++

		return json({
			data: {
				repository: Object.fromEntries(
					objects.map(([key, oid]) => [key, { text: this.git.blob(oid), isTruncated: false }]),
				),
			},
		})
	}

	async #head(config: string) {
		const { tree } = this.git.commitOf(this.commit)!
		const file = await this.git.object(this.commit, config)

		return {
			oid: this.commit,
			tree: { oid: tree },
			file: { ...file, object: { text: this.files.get(config) } },
		}
	}

	async #commits(name: string, variables: Record<string, unknown>): Promise<Response> {
		const errors: { type: string; path: string[]; message: string }[] = []

		const missing = (field: string) =>
			errors.push({
				type: "NOT_FOUND",
				path: ["repository", "object", field],
				message: "Could not resolve file",
			})

		const { sha } = variables as { sha?: string }
		const listed = variables as unknown as Listed
		const found = sha !== undefined && this.git.commitOf(sha) !== undefined
		const one = async () => (found ? this.#listed(sha!, listed, missing) : null)
		const object = name === "History" ? await this.#history(variables, missing) : await one()

		return json({ data: { repository: { object } }, ...(errors.length > 0 ? { errors } : {}) })
	}

	async #history(variables: Record<string, unknown>, missing: (field: string) => void) {
		const { start, path, first, after, author } = variables as unknown as HistoryVariables
		const chain = this.git.firstParents(start)

		const oid = async (sha?: string) =>
			sha === undefined ? null : ((await this.git.object(sha, path))?.oid ?? null)

		const parent = (sha: string) => this.git.commitOf(sha)!.parents[0]
		const touched = await Promise.all(chain.map(async (sha) => (await oid(sha)) !== (await oid(parent(sha)))))

		const by = (sha: string) =>
			author === undefined || `U_${this.git.commitOf(sha)!.author?.name}` === author.id

		const matching = chain.filter((sha, index) => touched[index] && by(sha))
		const offset = after === undefined ? 0 : Number(after.split(" ")[1]) + 1
		const page = matching.slice(offset, offset + first)
		const endCursor = page.length === 0 ? null : `${start} ${offset + page.length - 1}`

		const nodes = await Promise.all(
			page.map((sha) => this.#listed(sha, variables as unknown as Listed, missing)),
		)

		return { history: { pageInfo: { hasNextPage: offset + first < matching.length, endCursor }, nodes } }
	}

	async #listed(sha: string, { catalog, build, marked }: Listed, missing: (field: string) => void) {
		const commit = this.git.commitOf(sha)!
		const text = this.git.files(sha).get(build)
		const parent = commit.parents[0]
		const file = async (at: string) => (await this.git.object(at, catalog)) ?? (missing("catalog"), null)

		if (marked === true && text === undefined) missing("build")

		return {
			oid: sha,
			url: `https://github.com/anyknown-com/loop/commit/${sha}`,
			committedDate: commit.date ?? "2026-12-01T00:00:00Z",
			message: commit.message ?? "Push",
			author: {
				name: commit.author?.name ?? "Ana",
				user: commit.author?.name === undefined ? null : { login: commit.author.name },
			},
			catalog: await file(sha),
			build: marked === true && text !== undefined ? { object: { text } } : null,
			parents: { nodes: parent === undefined ? [] : [{ catalog: await file(parent) }] },
		}
	}
}
