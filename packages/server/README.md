# hl server

A Cloudflare Worker that lets people and agents edit an hl catalog in a GitHub repository.

- People edit messages in a web studio at `/studio`.
- Agents read and edit messages over MCP at `/mcp`.
- Each edit is one commit by the person who made it. The server translates the changed keys with Claude and commits them with `hl.lock.json` and the generated files.
- The MCP tool `publish` uploads the committed bundles of one target to the public bucket.
- A bulk run translates every missing and stale message of the chosen locales and namespaces, then commits once. More than 20 requests go as one Message Batch, at half price. The Durable Object polls it with an alarm, and the App's installation token commits the result, with the person who started the run as the author.
- Each Claude call is a job: a save or a bulk run, with its requests, token usage, cost and a log. Read them in the studio at `/studio/jobs`, or with the MCP tool `jobs`.

Apps still read their text from the bucket. The server is not in their path.

## Self-hosting

The server runs on the host of your public bucket, for example `hl.example.com`.
It takes five paths on that host. Every other path stays the bucket.
Below, `<host>` is that host, and `<owner>/<repo>` is the GitHub repository that holds the catalog.

You need:

- A public bucket on R2, set up as in [Cloudflare R2](../../README.md#cloudflare-r2). Its host is on a zone in your Cloudflare account.
- The catalog repository. It holds `hl.config.json`, the catalog, and the committed output of `hl build`.
- An Anthropic API key.
- Node 22 or later, pnpm, and a clone of this repository.

### 1. Make a webhook secret

```sh
openssl rand -hex 32
```

Keep the output. GitHub gets it in step 2, and the Worker in step 6.

### 2. Create a GitHub App

Create it under the account that owns `<owner>/<repo>`: Settings, Developer settings, GitHub Apps, New GitHub App.

| Setting | Value |
| --- | --- |
| GitHub App name | Any name. |
| Homepage URL | `https://<host>` |
| Callback URL | `https://<host>/oauth/github/callback` |
| Expire user authorization tokens | On. |
| Request user authorization (OAuth) during installation | Off. |
| Webhook | Active. |
| Webhook URL | `https://<host>/api/github/webhook` |
| Webhook secret | The secret from step 1. |
| Repository permissions | Contents: Read and write. Metadata: Read-only. |
| Organization permissions | Members: Read-only. |
| Subscribe to events | Push. |
| Where can this GitHub App be installed? | Only on this account. |

Then, on the page of the App:

1. Note the App ID and the Client ID.
2. Generate a new client secret. Keep it.
3. Generate a private key. GitHub downloads a `.pem` file. Keep it.
4. Install the App. Select only the repositories that hold the catalog.

### 3. Create the Cloudflare resources

Run these in `packages/server`:

```sh
npx wrangler login
npx wrangler kv namespace create hl-server-oauth
npx wrangler r2 bucket create <name>-studio
```

- The KV namespace holds the sessions and the OAuth grants. Note its id.
- The second bucket holds the server's copy of the catalog. Keep it private: do not connect a domain to it, and do not turn on its public URL.

### 4. Edit `wrangler.jsonc`

`packages/server/wrangler.jsonc` holds our instance. Replace these fields:

| Field | Value |
| --- | --- |
| `routes` | The five routes below, each with your zone in `zone_name`. |
| `kv_namespaces`, `OAUTH_KV` | The id from step 3. |
| `r2_buckets`, `STUDIO_BUCKET` | The private bucket from step 3. |
| `r2_buckets`, `PUBLIC_BUCKET` | Your public bucket. It serves the bundles on `<host>`. |
| `ratelimits`, `ANONYMOUS_LIMIT` | A `namespace_id` that no other rate limit in your Cloudflare account uses. |

The routes:

```
<host>/mcp*
<host>/studio*
<host>/api/*
<host>/oauth/*
<host>/.well-known/oauth-*
```

- Write `/mcp*`, not `/mcp`. Then `/mcp/` and `/mcp?…` also reach the Worker.
- Keep `durable_objects` and `migrations` as they are. The first deploy creates the `REPO_WRITER` Durable Object (migration `v1`, `new_sqlite_classes`). It runs the writes and the publishes one at a time, and it counts the limits.

Then set the vars:

| Var | Value |
| --- | --- |
| `ORIGIN` | `https://<host>`, with no trailing slash. |
| `REPO` | `<owner>/<repo>` |
| `BRANCH` | The branch that the server reads and commits to, for example `main`. |
| `CONFIG_PATH` | The path of `hl.config.json` in the repository. The catalog paths in it are relative to it. |
| `PUBLISH_TARGET` | The target that `publish` uploads, for example `web`. Its `out` folder must be committed. |
| `PUBLISH_PROJECT` | The `project` in `hl.config.json`. `publish` uploads to `<PUBLISH_PROJECT>/<PUBLISH_TARGET>/` in the public bucket. It is a var, so a commit cannot move publishes to another project. |
| `ALLOWED_LOGINS` | The GitHub logins that may log in, as a JSON array, for example `["octocat"]`. Members of the organization `<owner>` may log in anyway. If `<owner>` is a personal account, list every login. |
| `BATCH_THRESHOLD` | Optional. A bulk run with more requests than this goes as a Message Batch. The default is 20. |
| `GITHUB_APP_ID` | The App ID from step 2. |
| `GITHUB_CLIENT_ID` | The Client ID from step 2. |

### 5. Deploy

Run these at the root of this repository:

```sh
pnpm install
pnpm build
cd packages/server
npx wrangler deploy
```

- `pnpm build` builds the hl package and the studio page. The Worker needs both.
- Until step 6 is done, the server answers 500 to every request.

### 6. Set the secrets

Run these in `packages/server`. Each command asks for the value.

```sh
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put TOKEN_KEY
```

The private key goes in through a pipe:

```sh
openssl pkcs8 -topk8 -nocrypt -in <key>.pem | npx wrangler secret put GITHUB_APP_PRIVATE_KEY
```

| Secret | Value |
| --- | --- |
| `GITHUB_CLIENT_SECRET` | The client secret from step 2. |
| `GITHUB_APP_PRIVATE_KEY` | The private key from step 2, in PKCS#8 form. GitHub gives PKCS#1, so convert it with the command above. |
| `GITHUB_WEBHOOK_SECRET` | The secret from step 1. It has at least 32 characters. |
| `ANTHROPIC_API_KEY` | Your Anthropic API key. The server translates with it. |
| `TOKEN_KEY` | At least 32 random characters, for example from `openssl rand -hex 32`. It encrypts the sessions. |

- Keep a copy of `TOKEN_KEY`. A new `TOKEN_KEY` logs everyone out.
- If a secret is missing or too short, the server answers 500 to every request. `npx wrangler tail` shows its name.

### 7. Change the zone rules

The rules of the bucket host must skip the server paths: `/mcp*`, `/studio*`, `/api/*`, `/oauth/*` and `/.well-known/oauth-*`.

Upload to the public bucket only with `hl publish`, `hl rollback` or the server's `publish`. They write only JSON. Any other object in the bucket has the server's origin, so a page there could call the server as the signed-in user.

#### Cache Rule

Edit the Cache Rule from [Cloudflare R2](../../README.md#cloudflare-r2), step 4.

- Set its expression:

  ```
  (http.host eq "<host>" and not (starts_with(http.request.uri.path, "/mcp") or starts_with(http.request.uri.path, "/studio") or starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/oauth/") or starts_with(http.request.uri.path, "/.well-known/oauth-")))
  ```

- Cache eligibility: Eligible for cache.
- Edge TTL: use the origin's `Cache-Control` header.
- Under Edge TTL, add a status code TTL: the range 400 to 599, no store. So 4xx and 5xx answers are not cached.
- Browser TTL: respect the origin.

#### Transform Rule

Edit the Response Header Transform Rule from [Cloudflare R2](../../README.md#cloudflare-r2), step 5.

- Set its expression:

  ```
  (http.host eq "<host>" and not (starts_with(http.request.uri.path, "/mcp") or starts_with(http.request.uri.path, "/studio") or starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/oauth/") or starts_with(http.request.uri.path, "/.well-known/oauth-")))
  ```

- Keep its four headers, each with "Set static", never "Add":
  - `Access-Control-Allow-Origin: *`
  - `Access-Control-Expose-Headers: ETag`
  - `Content-Security-Policy: sandbox; default-src 'none'`
  - `X-Content-Type-Options: nosniff`
- Without the expression, the rule replaces the server's own headers.

#### Rate limiting rule

Add a rate limiting rule. We use 30 requests per 10 seconds per IP.

- Set its expression:

  ```
  (http.host eq "<host>" and (not (starts_with(http.request.uri.path, "/mcp") or starts_with(http.request.uri.path, "/studio") or starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/oauth/") or starts_with(http.request.uri.path, "/.well-known/oauth-")) or http.request.uri.path in {"/oauth/register" "/oauth/authorize" "/studio/login"}))
  ```

- Count by IP.
- Rate: 30 requests per 10 seconds.
- Action: Block, for 10 seconds.
- The rule skips the server paths, so the studio and MCP clients are not blocked.
- `/oauth/register`, `/oauth/authorize` and `/studio/login` keep it. The Worker also limits them to 20 requests a minute per IP, with `ANONYMOUS_LIMIT`.

### 8. Check

1. Open `https://<host>/studio`. Log in with GitHub. The studio lists the catalog.
2. Connect an agent, as in [Agents](#agents). Ask it to `get` one key.
3. Open a bundle URL, for example `https://<host>/<project>/<target>/manifest.json`. It still comes from the bucket, with the four headers of the Transform Rule.

## Use

### Studio

- Open `https://<host>/studio` and log in with GitHub.
- You can log in if your login is in `ALLOWED_LOGINS` or you are a member of the organization `<owner>`, and you can read `<owner>/<repo>`.
- If you can push to the repository, you can edit. Otherwise you can only read.
- **Languages**, above the grid, picks the languages that the grid, the sidebar and the key panel show. The search and the filters look only at those languages. The URL holds the choice, for example `?locales=zh-Hant,en`. The browser keeps your last choice and the sets you save.
- A session ends after 30 days without use.

### Agents

Add the server to Claude Code:

```sh
claude mcp add --transport http hl https://<host>/mcp
```

- Then log in: run `/mcp` in Claude Code and choose `hl`.
- The consent page asks you to allow read and edit, or read only. Then you log in with GitHub.
- `search`, `get` and `check` read the catalog. `jobs` reads the jobs and their logs.
- `set`, `remove`, `publish` and `translate` change it. They need read and edit on the consent page, and push access to the repository. `translate` answers a preview with the count and the estimated cost; call it again with `confirm: true` to start.

### Limits

| Limit | Value |
| --- | --- |
| Keys in one write | 50 |
| Characters in one message | 2,000 |
| Body of one write | 256 KB |
| Writes per person | 30 an hour |
| Translated messages per person | 4,000 a day (UTC) |
| Translated messages for all users together | 20,000 a day (UTC) |
| Bulk runs at a time | 1 |
| Jobs kept | the newest 200 |
| Requests to `/studio/login`, `/oauth/authorize` and `/oauth/register` | 20 a minute per IP |
| Body of one webhook delivery | 1 MB |

The limits are constants in `src/write/constants.ts`, `src/jobs/constants.ts` and `src/constants.ts`. The prices that a job's cost uses are in `src/jobs/prices.ts`. The per-IP limit is `ANONYMOUS_LIMIT` in `wrangler.jsonc`.
