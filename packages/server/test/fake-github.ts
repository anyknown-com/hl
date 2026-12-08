import { gitOid } from "./git-oid"

type Permissions = { push: boolean; pull: boolean }

type GraphqlBody = { query: string; variables: Record<string, string> }

type TreeEntry = { path: string; type: string; sha: string }

const json = (body: unknown, status = 200) => Response.json(body, { status })

const REPO = "/repos/anyknown-com/loop"

const pathOf = (expression: string) => expression.split(":")[1]

export class FakeGitHub {
	members = new Set<string>()
	permissions = new Map<string, Permissions>()
	blobQueries = 0
	refreshes = 0
	commit = ""
	files = new Map<string, string>()
	#oids = new Map<string, string>()
	#trees = new Map<string, TreeEntry[]>()
	#tokens = new Map<string, string>()
	#refreshTokens = new Map<string, string>()
	#issued = 0

	person(login: string, permissions?: Permissions): string {
		if (permissions !== undefined) this.permissions.set(login, permissions)

		return `code-${login}`
	}

	async push(files: Record<string, string>): Promise<void> {
		this.files = new Map([...this.files, ...Object.entries(files)])

		const texts = [...this.files.values()]
		const oids = await Promise.all(texts.map(gitOid))

		oids.forEach((oid, index) => this.#oids.set(oid, texts[index]))
		this.commit = await gitOid(`commit ${this.#issued++} ${JSON.stringify([...this.files])}`)
	}

	fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
		const request = new Request(input, init)
		const path = new URL(request.url).pathname
		const login = this.#tokens.get(request.headers.get("authorization")?.replace("Bearer ", "") ?? "")
		const member = path.match(/^\/orgs\/anyknown-com\/members\/(.+)$/)?.[1]

		if (path === "/login/oauth/access_token") return this.#token(await request.formData())
		if (path === "/graphql") return this.#graphql(await request.json<GraphqlBody>())
		if (path === "/user") return login === undefined ? json({}, 401) : json({ login })
		if (path === `${REPO}/installation`) return json({ id: 7 })
		if (path === "/app/installations/7/access_tokens") return this.#appToken()
		if (member !== undefined) return new Response(null, { status: this.members.has(member) ? 204 : 404 })
		if (path.startsWith(`${REPO}/git/trees/`)) return json({ tree: this.#trees.get(path.split("/").at(-1)!) })
		if (path === REPO) return this.#repo(login)

		return json({ message: `fake GitHub has no ${request.method} ${path}` }, 404)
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

		if (name === "Head")
			return json({ data: { repository: { ref: { target: await this.#head(variables.config) } } } })

		if (name === "Paths") {
			const repository = {
				catalog: await this.#tree(pathOf(variables.catalog)),
				lock: await this.#blob(pathOf(variables.lock)),
			}

			return json({ data: { repository } })
		}

		const blobs = Object.entries(variables).filter(([key]) => /^b\d+$/.test(key))

		this.blobQueries++

		return json({
			data: { repository: Object.fromEntries(blobs.map(([key, oid]) => [key, this.#blobText(oid)])) },
		})
	}

	#blobText(oid: string) {
		return { text: this.#oids.get(oid), isTruncated: false }
	}

	async #head(config: string) {
		const text = this.files.get(config)!

		return { oid: this.commit, file: { oid: await gitOid(text), object: { text } } }
	}

	async #blob(path: string) {
		const text = this.files.get(path)

		return text === undefined ? null : { oid: await gitOid(text) }
	}

	async #tree(dir: string) {
		const under = [...this.files].filter(([path]) => path.startsWith(`${dir}/`))
		const shas = await Promise.all(under.map(([, text]) => gitOid(text)))

		const tree = under.map(([path], index) => ({
			path: path.slice(dir.length + 1),
			type: "blob",
			sha: shas[index],
		}))

		const oid = await gitOid(JSON.stringify(tree))

		this.#trees.set(oid, tree)

		return { oid }
	}
}
