import { FakeGit } from "./fake-git"

type Permissions = { push: boolean; pull: boolean }

type GraphqlBody = { query: string; variables: Record<string, string> }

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

	push(files: Record<string, string>): Promise<void> {
		return this.git.push(files)
	}

	fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
		const request = new Request(input, init)
		const path = new URL(request.url).pathname
		const login = this.#tokens.get(request.headers.get("authorization")?.replace("Bearer ", "") ?? "")
		const member = path.match(/^\/orgs\/anyknown-com\/members\/(.+)$/)?.[1]
		const git = path.startsWith(`${REPO}/git/`) ? path.slice(`${REPO}/git/`.length) : undefined

		if (path === "/login/oauth/access_token") return this.#token(await request.formData())
		if (path === "/graphql") return this.#graphql(await request.json<GraphqlBody>())
		if (path === "/user") return this.#user(login)
		if (path === `${REPO}/installation`) return json({ id: 7 })
		if (path === "/app/installations/7/access_tokens") return this.#appToken()
		if (member !== undefined) return this.#member(member)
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

	#member(login: string): Response {
		return new Response(null, { status: this.memberStatus ?? (this.members.has(login) ? 204 : 404) })
	}

	#repo(login: string | undefined): Response {
		const permissions = login === undefined ? undefined : this.permissions.get(login)

		return permissions === undefined ? json({}, 404) : json({ permissions })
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
}
