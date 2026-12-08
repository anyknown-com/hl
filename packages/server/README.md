# hl server

A Cloudflare Worker that lets people and agents edit an hl catalog in a GitHub repository.

- People edit messages in a web studio at `/studio`.
- Agents read and edit messages over MCP at `/mcp`.
- Each edit is one commit by the person who made it. With an Anthropic API key, the server translates the changed keys with Claude and commits them with `hl.lock.json` and the generated files.
- The MCP tool `publish` uploads the committed bundles of one target to the public bucket.
- With an Anthropic API key, a bulk run translates every missing and stale message of the chosen locales and namespaces, then commits once. More than 20 requests go as one Message Batch, at half price. The Durable Object polls it with an alarm, and the App's installation token commits the result, with the person who started the run as the author. Just before the commit, it checks that this person can still push; if not, the run fails and commits nothing. Only this person or an admin of the repo can cancel the run.
- Each Claude call is a job: a save or a bulk run, with its requests, token usage, cost and a log. Read them in the studio at `/studio/jobs`, or with the MCP tool `jobs`.

## Self-hosting

The server runs in one of two modes. The var `BUNDLES` picks it.

| Mode | `BUNDLES` | Who serves the bundles | Needs |
| --- | --- | --- | --- |
| Simple | `worker` | The Worker, from the public bucket, with its own cache. | A Cloudflare account. It runs on `workers.dev`. |
| Edge | `edge` | An R2 custom domain. The Worker is not in the path of the apps. | A domain on Cloudflare and three zone rules. |

Start with simple mode. `wrangler.jsonc` in this folder deploys it.
Move to [edge mode](#edge-mode) when the apps should read the bundles from your own domain, with no Worker in their path.

You need:

- A Cloudflare account. The dashboard shows its `workers.dev` subdomain under Workers & Pages.
- The catalog repository. It holds `hl.config.json`, the catalog, and the committed output of `hl build`.
- Node 22 or later, pnpm, and a clone of this repository.
- An Anthropic API key, if the server is to translate. See [Translation](#translation).

### One command

Run these at the root of the clone:

```sh
pnpm install
pnpm --filter hl-server self-host
```

It asks:

| Question | Default |
| --- | --- |
| Worker name | `hl` |
| GitHub repository of the catalog, `owner/name` | None. |
| Branch | `main` |
| Path of `hl.config.json` in the repository | `hl.config.json` |
| Project and target that `publish` uploads | None. |
| GitHub logins that may log in | The owner, if it is a personal account. Members of an organization owner may log in anyway. |
| Custom domain | None: the server runs on `https://<name>.<subdomain>.workers.dev`. |
| Translate with Claude | No. |

Then it does the rest. You do four things:

1. If wrangler is not logged in, log in to Cloudflare in the browser. With more than one account, pick one by number.
2. The browser opens a local page, which sends you on to GitHub with the App's settings. Check the name of the App, then click **Create GitHub App**.
3. The browser opens the App's install page. Choose **Only select repositories**, pick the catalog repository, and click **Install**. Then press Enter in the terminal.
4. With translation on, wrangler asks for the Anthropic API key. It does not show what you type.

It builds, deploys, sets the secrets through `wrangler secret put`, and prints the studio URL and the `claude mcp add` line. Then do [step 6](#6-publish-and-check).

It writes two files in `deploy`:

| File | What it holds |
| --- | --- |
| `<name>.jsonc` | The config of your Worker: `wrangler.jsonc` with your answers and the App's IDs. `wrangler.jsonc` stays as it is. |
| `<name>.secrets.json` | The App's client secret, webhook secret and private key, and `TOKEN_KEY`. Only you can read it (mode 600), and git ignores it. |

- Keep `<name>.secrets.json`. A new `TOKEN_KEY` logs everyone out.
- Run the command again at any time. It skips what is done and asks only for what is missing. To turn on translation later, run it again and answer yes.
- `pnpm --filter hl-server self-host --dry-run` prints the plan, the App manifest and the config. It makes no network calls and writes no file.
- The manifest cannot set "Expire user authorization tokens", but GitHub turns it on for every new App. The server needs it on, so there is nothing to change.
- To deploy a new version later, run `pnpm build` at the root, then `npx wrangler deploy -c deploy/<name>.jsonc` in `packages/server`.
- It sets up simple mode. For edge mode, see [Edge mode](#edge-mode).

### By hand

Steps 1 to 6 do the same by hand.

Below, `<name>` is the Worker name in `wrangler.jsonc` (`hl` by default), `<subdomain>` is the `workers.dev` subdomain of your Cloudflare account, and `<owner>/<repo>` is the GitHub repository that holds the catalog.
The server URL, `<server>`, is `https://<name>.<subdomain>.workers.dev`.

### 1. Make a webhook secret

```sh
openssl rand -hex 32
```

Keep the output. GitHub gets it in step 2, and the Worker in step 5.

### 2. Create a GitHub App

Create it under the account that owns `<owner>/<repo>`: Settings, Developer settings, GitHub Apps, New GitHub App.

| Setting | Value |
| --- | --- |
| GitHub App name | Any name. |
| Homepage URL | `<server>` |
| Callback URL | `<server>/oauth/github/callback` |
| Expire user authorization tokens | On. |
| Request user authorization (OAuth) during installation | Off. |
| Webhook | Active. |
| Webhook URL | `<server>/api/github/webhook` |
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

### 3. Edit `wrangler.jsonc`

Replace every value in angle brackets:

| Var | Value |
| --- | --- |
| `ORIGIN` | The server URL, with no trailing slash. |
| `REPO` | `<owner>/<repo>` |
| `PUBLISH_PROJECT` | The `project` in `hl.config.json`. `publish` uploads to `<PUBLISH_PROJECT>/<PUBLISH_TARGET>/` in the public bucket. It is a var, so a commit cannot move publishes to another project. |
| `PUBLISH_TARGET` | The target that `publish` uploads, for example `web`. Its `out` folder must be committed. |
| `GITHUB_APP_ID` | The App ID from step 2. |
| `GITHUB_CLIENT_ID` | The Client ID from step 2. |

Check the others:

| Var | Value |
| --- | --- |
| `BRANCH` | The branch that the server reads and commits to. The default is `main`. |
| `CONFIG_PATH` | The path of `hl.config.json` in the repository. The catalog paths in it are relative to it. |
| `ALLOWED_LOGINS` | The GitHub logins that may log in, as a JSON array, for example `["octocat"]`. Members of the organization `<owner>` may log in anyway. If `<owner>` is a personal account, list every login. |
| `BATCH_THRESHOLD` | Optional. A bulk run with more requests than this goes as a Message Batch. The default is 20. |

- To rename the Worker, change `name`, and change `ORIGIN` and the URLs of the App with it.
- `ANONYMOUS_LIMIT` and `HISTORY_LIMIT` each need a `namespace_id` that no other rate limit in your Cloudflare account uses. Change `1001` or `1002` if one does.
- Keep `durable_objects` and `migrations` as they are. The first deploy creates the `REPO_WRITER` Durable Object (migration `v1`, `new_sqlite_classes`). It runs the writes, the publishes and the starts of bulk runs one at a time, and it counts the limits.
- The first deploy also creates the `HISTORY_WARMER` Durable Object (migration `v2`). It computes the change history in the background: after each push, the commits of the push; after a deploy, the newest 5 pages. Keep `triggers`: its cron wakes the warmer every 5 minutes.

### 4. Deploy

Run these at the root of this repository:

```sh
pnpm install
pnpm build
cd packages/server
npx wrangler login
npx wrangler deploy
```

- `pnpm build` builds the hl package and the studio page. The Worker needs both.
- The KV namespace and the buckets in `wrangler.jsonc` have no ids. The first deploy creates them: `<name>-oauth-kv`, `<name>-studio-bucket` and `<name>-public-bucket`. Later deploys keep them.
- `<name>-studio-bucket` holds the server's copy of the catalog. Keep it private: do not turn on its public URL.
- Until step 5 is done, the studio and MCP answer 500. The bundles are served already.

### 5. Set the secrets

Run these in `packages/server`. Each command asks for the value.

```sh
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put GITHUB_WEBHOOK_SECRET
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
| `TOKEN_KEY` | At least 32 random characters, for example from `openssl rand -hex 32`. It encrypts the sessions. |
| `ANTHROPIC_API_KEY` | Optional. Your Anthropic API key. The server translates with it. |

- Keep a copy of `TOKEN_KEY`. A new `TOKEN_KEY` logs everyone out.
- If a required secret is missing or too short, the studio and MCP answer 500. `npx wrangler tail` shows its name.

### 6. Publish and check

1. Open `<server>/studio`. Log in with GitHub. The studio lists the catalog.
2. Connect an agent, as in [Agents](#agents). Ask it to `publish`. It uploads the committed bundles of `PUBLISH_TARGET` to `<name>-public-bucket`.
3. Open `<server>/<project>/<target>/manifest.json`. Open it again: the second answer has `cf-cache-status: HIT`.
4. In your app, set `baseUrl` to the server URL.

`hl publish` and `hl rollback` also work. Set the `bucket` of the target to `<name>-public-bucket`, and use an R2 API token as in [Cloudflare R2](../../README.md#cloudflare-r2), step 6.

### How the Worker serves the bundles

In simple mode, the Worker answers these paths from the public bucket:

| Path | `Cache-Control` |
| --- | --- |
| `/<project>/<target>/v/<hash>/<locale>.json` | `public, max-age=31536000, immutable` |
| `/<project>/<target>/manifest.json` | `public, max-age=60, stale-while-revalidate=86400` |
| `/<project>/<target>/versions.json` | `no-store` |

- `Cache-Control` and `Content-Type` are the ones that the publish stored with the object.
- Each answer has an `ETag`. A request with a matching `If-None-Match` gets 304.
- Each answer has `Access-Control-Allow-Origin: *`, `Access-Control-Expose-Headers: ETag`, `Content-Security-Policy: sandbox; default-src 'none'`, `X-Content-Type-Options: nosniff` and `Strict-Transport-Security`.
- `OPTIONS` answers the CORS preflight: `GET` and `HEAD`, with the request header `If-None-Match`.
- A missing object is a 404 with `no-store`.
- Every other path is the server. The server answers with `no-store`.
- `"cache": { "enabled": true }` in `wrangler.jsonc` turns on [Workers Cache](https://developers.cloudflare.com/workers/cache/). Cloudflare keeps each bundle answer for as long as its `Cache-Control` allows, and answers from that copy without running the Worker or reading the bucket. A deploy starts a new, empty cache.
- The cache key has no scheme, so each bundle answer has `Vary: X-Forwarded-Proto`. A plain HTTP request never gets a cached copy: the Worker sends it to HTTPS.

## Edge mode

In edge mode, an R2 custom domain serves the bundles, as in [Cloudflare R2](../../README.md#cloudflare-r2).
The Worker shares that host on five routes. Every other path stays the bucket.
Our instance at `hl.anyknown.com` runs so. Its config is [`deploy/anyknown.jsonc`](deploy/anyknown.jsonc).

Below, `<host>` is the host of the bucket, for example `hl.example.com`. `<server>` is `https://<host>`.

Do the steps of simple mode, with these changes:

- The public bucket is the bucket of `<host>`, on a zone in your Cloudflare account.
- In step 3, also change these fields of `wrangler.jsonc`:

  | Field | Value |
  | --- | --- |
  | `BUNDLES` | `edge` |
  | `ORIGIN` | `https://<host>` |
  | `workers_dev` | `false` |
  | `routes` | The five routes below, each with your zone in `zone_name`. |
  | `r2_buckets`, `PUBLIC_BUCKET` | Add `bucket_name`: the bucket of `<host>`. |
  | `cache` | Remove it. The Worker serves no bundles. |

- The routes:

  ```
  <host>/mcp*
  <host>/studio*
  <host>/api/*
  <host>/oauth/*
  <host>/.well-known/oauth-*
  ```

  Write `/mcp*`, not `/mcp`. Then `/mcp/` and `/mcp?…` also reach the Worker.

- After step 5, change the zone rules below.

The rules of `<host>` must skip the server paths: `/mcp*`, `/studio*`, `/api/*`, `/oauth/*` and `/.well-known/oauth-*`.

Upload to the public bucket only with `hl publish`, `hl rollback` or the server's `publish`. They write only JSON. Any other object in the bucket has the server's origin, so a page there could call the server as the signed-in user.

### Cache Rule

Edit the Cache Rule from [Cloudflare R2](../../README.md#cloudflare-r2), step 4.

- Set its expression:

  ```
  (http.host eq "<host>" and not (starts_with(http.request.uri.path, "/mcp") or starts_with(http.request.uri.path, "/studio") or starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/oauth/") or starts_with(http.request.uri.path, "/.well-known/oauth-")))
  ```

- Cache eligibility: Eligible for cache.
- Edge TTL: use the origin's `Cache-Control` header.
- Under Edge TTL, add a status code TTL: the range 400 to 599, no store. So 4xx and 5xx answers are not cached.
- Browser TTL: respect the origin.

### Transform Rule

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

### Rate limiting rule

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

### Check edge mode

1. Do the checks of [simple mode](#6-publish-and-check), steps 1 and 2.
2. Open a bundle URL, for example `https://<host>/<project>/<target>/manifest.json`. It comes from the bucket, with the four headers of the Transform Rule.

## Translation

With `ANTHROPIC_API_KEY`, each save translates the changed keys into the locales that are not in `human`, and commits them with the lock.

Without it, translation is off:

- A save commits the human-written messages and the generated files.
- In the other locales, a changed key keeps its old message, and a new key gets the human-written message. Their lock entries stay as they were, so these messages are stale.
- The studio and the MCP instructions say that translation is off.
- Bulk runs are off: MCP does not offer `translate`, and `POST /api/jobs` answers 422.
- To translate them later, run `hl translate` in the repository and push. Or set `ANTHROPIC_API_KEY`: from then on, a save of a key also translates its stale locales.

## Our instance

`deploy/anyknown.jsonc` holds our instance at `hl.anyknown.com`, in edge mode. Deploy it from `packages/server`:

```sh
pnpm deploy:anyknown
```

It builds the repository and runs `wrangler deploy -c deploy/anyknown.jsonc`. A plain `npx wrangler deploy` deploys the template in `wrangler.jsonc` as the Worker `hl`, which is not ours.

## Use

### Studio

- Open `<server>/studio` and log in with GitHub.
- You can log in if your login is in `ALLOWED_LOGINS` or you are a member of the organization `<owner>`, and you can read `<owner>/<repo>`.
- If you can push to the repository, you can edit. Otherwise you can only read.
- **Languages**, above the grid, picks the languages that the grid, the sidebar and the key panel show. The search and the filters look only at those languages. The URL holds the choice, for example `?locales=zh-Hant,en`. The browser keeps your last choice and the sets you save.
- A session ends after 30 days without use.

### Agents

Add the server to Claude Code:

```sh
claude mcp add --transport http hl <server>/mcp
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
| Bulk-run previews and starts per person | 20 in 10 minutes |
| Jobs kept | the newest 200 |
| Requests to `/studio/login`, `/oauth/authorize` and `/oauth/register` | 20 a minute per IP |
| History reads that need GitHub (studio and MCP) | 20 a minute per person |
| Body of one webhook delivery | 1 MB |

The limits are constants in `src/write/constants.ts`, `src/jobs/constants.ts` and `src/constants.ts`. The prices that a job's cost uses are in `src/jobs/prices.ts`. The per-IP limit is `ANONYMOUS_LIMIT` and the history limit is `HISTORY_LIMIT`, both in `wrangler.jsonc`.
