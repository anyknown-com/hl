# hl specification

Status: draft for 0.1.0. The code does not implement all of it yet.

hl (human language) hosts the interface text of an app.
The text lives in one bucket behind a CDN.
No code of yours runs in the read path, unless the hl server serves the bucket (see "hl server").
Apps read it with the TypeScript or the Swift client.

## Packages

- npm: `@anyknown/hl`.
  - `.` is the browser and server client.
  - `./react` holds the React bindings.
  - `./core` holds check, build, translate and catalog edits (set and remove) as functions over files in memory. It imports no Node module and no Claude SDK, so a Cloudflare Worker can run it.
  - `./claude` holds the Claude request that `hl translate` sends, for a caller of `./core` that brings its own Anthropic client.
  - The `hl` binary is the CLI.
  - CLI-only dependencies stay out of the `.` entry.
- SwiftPM: the package `HL` at the repository root, with the product and module `HL`.
  - iOS 17 or later. macOS 14 or later.
- One version covers both.
  - Releases are tagged `vX.Y.Z`.
  - Prereleases are tagged `vX.Y.Z-alpha.N` and publish to the npm dist-tag `next`.

## Published layout

All files for one target live under `<base>/<project>/<target>/`.

| Path | Content | `Cache-Control` |
| --- | --- | --- |
| `v/<hash>/<locale>.json` | The messages of one locale. Immutable. | `public, max-age=31536000, immutable` |
| `manifest.json` | The current version. | `public, max-age=60, stale-while-revalidate=86400` |
| `versions.json` | The history of published versions: a JSON array of manifests, oldest first. Not read by clients. | `no-store` |

- `<hash>` is the first 16 hex characters of the SHA-256 of the bundle bytes.
- The server sends an `ETag` with `manifest.json`.

### Bundle

```json
{
  "builtAt": "2026-12-01T00:00:00.000Z",
  "messages": { "pass/approvals.title": "Approvals", "root.firstDay": "First day" }
}
```

- `builtAt` is the commit time of the catalog. See "Lookup".
- `messages` maps each full key to its message. The keys are sorted.

### Manifest

```json
{
  "version": 12,
  "published": "2026-12-08T09:00:00Z",
  "builtAt": "2026-12-01T00:00:00.000Z",
  "locales": { "en": "3f9a1c04d2e8b771", "zh-Hant": "b20e77a95c13f046" }
}
```

- `version` is an integer that grows by one at each publish.
- `published` is the ISO 8601 UTC time when this version was first published.
- `builtAt` is the `builtAt` of the bundles of this version.
- `locales` maps each locale to the hash of its bundle.

### Publish

1. Upload every new bundle.
2. Append the new version to `versions.json`.
3. Upload `manifest.json` last.

- A client never sees a manifest that points to a missing bundle.
- The store is any S3-compatible bucket, for example Cloudflare R2.

### Rollback

- Rollback rewrites `manifest.json` to an earlier entry of `versions.json`.
- Rollback keeps the `published` time of that earlier version.
- Rollback deletes no bundle.

## Catalogs

- A catalog file is `<catalog>/<locale>/<namespace>.json`.
  - A namespace can be in a subdirectory. Then its name has `/`: `<catalog>/en/pass/approvals.json` is the namespace `pass/approvals`.
  - A namespace cannot contain `.`.
- A catalog file is a flat JSON object. Each key maps to a message.
  - A key can contain `.` and `/`.
- The full key is `<namespace>.<key>`. A full key splits into the namespace and the key at its first `.`.
- A catalog edit (set or remove) takes only full keys of ASCII letters, digits, `_` and `-`, joined by `/` in the namespace and by `.` or `/` in the key.
- An optional `<catalog>/_meta/<namespace>.json` holds data about a namespace:

```json
{
  "maps": ["zone"],
  "descriptions": { "firstDay": "The first day of a trial." }
}
```

- `maps` lists key prefixes that are maps. See "Map accessors".
- `descriptions` holds notes for translators, by key.
- An optional `<catalog>/_meta/glossary.json` holds the glossary for `hl translate`:

```json
{
  "Approvals": { "ja": "承認", "de": "Freigaben" }
}
```

- Each term maps a locale to the required translation of the term.
- An optional `<catalog>/_meta/style.json` holds a style note for each locale, for `hl translate`:

```json
{
  "ko": "Use 해요체."
}
```

- So `_meta/glossary.json` and `_meta/style.json` are not the data of the namespaces `glossary` and `style`.

## Config: `hl.config.json`

```json
{
  "project": "app",
  "source": "zh-Hant",
  "fallback": "en",
  "locales": ["zh-Hant", "en", "ja"],
  "human": ["zh-Hant", "en"],
  "catalog": "catalog",
  "targets": {
    "web": { "include": ["root", "pass"], "out": "dist/hl/web", "ts": "src/messages.ts" },
    "mac": { "include": ["pass"], "out": "dist/hl/mac", "swift": "Sources/App/L", "swiftBundle": "main", "bucket": "app-hl" }
  }
}
```

- `project`: the project name in the published layout.
- `source`: the source locale. It must be in `locales`.
- `fallback`: optional. The fallback locale of the Swift accessors. It must be in `locales`. The default is `source`.
- `locales`: all locales.
- `human`: the locales that people write by hand. They must be in `locales`.
- `catalog`: the catalog directory.
- `targets`: one entry for each set of bundles.
  - `include`: namespace prefixes. The prefix `pass` includes the namespaces `pass` and `pass/…`.
  - `out`: the output directory of `hl build`.
  - `ts`: optional. The path of the generated TypeScript module.
  - `swift`: optional. The directory of the generated Swift files.
  - `swiftBundle`: optional. The bundle that holds the bundled JSON at runtime.
    - `module` is `Bundle.module`, for a SwiftPM target. It is the default.
    - `main` is `Bundle.main`, for an app target.
  - `swiftBundledPath`: optional. The path of the `bundled` directory in the resources of that bundle. The default is `bundled`.
  - `bucket`: optional. The S3 bucket that `publish` and `rollback` use.
- Paths are relative to the config file.

## Lock: `hl.lock.json`

The lock is next to the config file. `hl translate` writes it.

```json
{
  "ja": { "pass/approvals.title": "5d41402abc4b2a76", "root.firstDay": "7d793037a0760186" }
}
```

- It maps each translated locale to the source hash of each full key, at the time `hl translate` wrote that key.
- The source hash is the first 16 hex characters of the SHA-256 of a JSON array.
  - The array holds the message of the key in each `human` locale, in the order of `human`.
  - A missing message is `null`.
  - So an edit to any human locale changes the hash.
- A translation is stale when the current source hash differs from the lock.
  - A key that the lock does not have is stale too.
- The keys are sorted.

## Message syntax

Messages use a subset of ICU MessageFormat 1.

Supported:

- `{arg}`: an argument.
- `{n, plural, =0 {…} one {…} other {…}}`: a plural. Inside it, `#` is the number.
- `{x, select, a {…} other {…}}`: a select.
- `''`: a literal `'`.
- `'{'`: a literal `{`.

Not supported:

- Date, time and number arguments and skeletons.
- Code formats dates and numbers itself and passes them in as strings.

Rules:

- `#` uses the number format of the locale.
- `plural` and `select` must have an `other` branch.
- TypeScript gets plural categories from `Intl.PluralRules`.
- Swift gets plural categories from a table generated from CLDR `plurals.json`.
  - The table and its generator script are committed.
- One shared fixture file runs in the TypeScript tests and in the Swift tests.
  - Both must print the same text.

## Lookup

`builtAt` is the commit time of the last git commit that touches the catalog directory, in ISO 8601 UTC. Before any commit touches it, `builtAt` is the time of the build.

- `hl build` reads it with `git log -1 --format=%cI -- <catalog>`.
- `hl build --built-at <time>` overrides it.
- So once the catalog is committed, a build of the same commit always gives the same bytes.

The client looks up a key in this order:

1. remote messages for the current locale;
2. bundled messages for the current locale;
3. bundled messages for each locale of the fallback chain;
4. bundled messages for the source locale;
5. the key itself.

Remote freshness:

- The client ignores a remote bundle whose `builtAt` is older than the bundled `builtAt`.
- The client reads the remote `builtAt` from the manifest.
- So an old publish or a rollback never replaces text that a newer app build ships.
- A manifest whose `builtAt` is older than the bundled `builtAt`, or that lacks the current locale, also drops any stored remote copy.
  - So a rollback reaches users who already have the newer copy.

Argument compatibility:

- The client uses a remote message only if it parses.
- The client uses a remote message only if its argument names equal, as a set, those of the first shipped message for that key.
  - The first shipped message is the bundled message of the current locale, then of the fallback chain, then of the source locale.
  - `hl check` keeps the argument names of every locale equal to those of the source.
- Otherwise the client uses the bundled message.

When the meaning of a message changes, give it a new key.
Do not change the meaning under an existing key.
Old app builds would show the new meaning in the old place.

## Typed accessors

`hl build` generates accessors.

- TypeScript: one module. Example: `m.thread.day({ weekday, date })`. See "TypeScript module".
- Swift: plain static functions that look up a key. Example: `L.Thread.day(weekday:date:)`. See "Swift files".
  - Swift messages load from bundled JSON at runtime.
  - Messages are never written into Swift source as literals.
- Plural arguments are numbers.
- Other arguments are strings.

### TypeScript module

- The module exports `createMessages(hl: Hl)`. It returns a tree of accessors.
- The segments of the namespace path and the `.` segments of the key become nested objects.
  - `pass/approvals.title` is `m.pass.approvals.title`.
  - `root.settings.title` is `m.root.settings.title`.
- A message without arguments is a getter. `m.root.firstDay` reads like a string.
- A message with arguments is a function that takes one object.
  - `plural` arguments are `number`. Other arguments are `string`.
  - The function has `.parts(args)`, which returns `MessagePart[]`.
- A map is an object with `get(id: string): string | undefined`.
- Two keys that give the same accessor path are an error.
- The module starts with the line `// @generated by hl`.
- The output is deterministic.

### Swift files

- `L.swift` declares `enum L` and `L.store`. Each top-level segment of a namespace path gets one more file, for example `Pass.swift`.
- The segments of the namespace path and the `.` segments of the key become nested enums.
  - Enum names are UpperCamelCase. The last segment is a lowerCamelCase member.
  - `pass/approvals.title` is `L.Pass.Approvals.title`.
- A message without arguments is `static var title: String`.
- A message with arguments is `static func waiting(name: String) -> String`.
  - It also has `waitingParts(name:)`, which returns `[MessagePart]`.
  - The parameters are in the order of their first use in the source message.
  - `plural` arguments are `Int`. Other arguments are `String`.
- A map is an enum with `static func get(_ id: String) -> String?`.
- The accessors read `L.store`, a `static let`.
  - Its first read calls `HLStore.shared.configuredIfNeeded(…)` with the config of the target. See "Swift client".
  - Later reads cost one load of a static.
- Each file starts with the line `// @generated by hl`.
- `hl build` first deletes the `.swift` files in the directory that start with that line.

### Parts

- Both runtimes have `formatToParts`.
- It returns a list of literal parts and argument parts, in the order of the translation.
- Each accessor for a message with arguments also has a parts form.
  - TypeScript: `m.thread.day.parts({ weekday, date })`.
  - Swift: `L.Thread.dayParts(weekday:date:)`.
- The UI can then style an argument wherever the translation puts it.

### Map accessors

- A map is a key prefix that `_meta` marks as a map.
- Use a map for text that the app looks up by a data key, for example a status code.
- The accessor is `get(id)`.
- `get(id)` returns the text of `<prefix>/<id>`, or nothing when that key does not exist.

### Locale changes

- Accessors read the current locale.
  - On the web, a React hook draws the UI again when the locale changes.
  - In Swift, an Observation store draws the UI again when the locale changes.

## Client

1. The client shows bundled text first.
   - Swift apps bundle all locales.
   - Web apps load the chunk of the current locale from the app build before the first render.
2. The client then checks `manifest.json` in the background with `If-None-Match`.
3. When the hash of the current locale changes, the client downloads the new bundle.
4. The client stores the bundle.
   - Web: `localStorage`.
   - Swift: the Caches directory.
5. The client notifies its subscribers.

- Network failures are silent. The client keeps the text it has.

### Swift client

- The generated accessors need no setup.
  - Their first read calls `HLStore.shared.configuredIfNeeded(project:locales:sourceLocale:fallbackLocale:bundled:)`.
  - It configures the store from `swiftBundledPath` in `swiftBundle`, without `baseURL`.
  - It does nothing when the store is configured already.
- Call `HLStore.shared.configure(project:target:baseURL:locales:sourceLocale:fallbackLocale:bundled:)` at launch to get remote updates.
  - `bundled` is the directory of `bundled/<locale>.json` from `hl build`. Add it to the app as a folder resource.
  - It replaces the configuration, also one that `configuredIfNeeded` made before.
  - Both calls check and change the configuration under one lock. So `configure` wins in either order, also from another thread.
- `refresh()` checks the manifest. `setLocale(_:)` stores the choice, or forgets it when `nil`, then refreshes.
- `HLStore` is `Observable`. A view that reads a message draws again when the locale or the text changes.
- `HLStore.$override.withValue(locale) { … }` sets the locale for one task, so tests can run in parallel.

### Locale negotiation

- The order is: the stored choice, then the platform preferences, then the fallback locale.
- A preference matches a supported locale exactly, then by Chinese script, then without its region, then by language.
- `zh-TW`, `zh-HK`, `zh-MO` and `zh-Hant*` map to `zh-Hant`.
- `zh-CN`, `zh-SG` and `zh-Hans*` map to `zh-Hans`.
- A bare `zh` maps to `zh-Hant`.
- There is no locale prefix in URLs.

## CLI

| Command | What it does |
| --- | --- |
| `hl check` | Checks each locale against the source locale. |
| `hl build` | Runs `check`, then writes the output of each target. The output is deterministic. |
| `hl publish` | Uploads to an S3-compatible store through `aws4fetch`, in the publish order above. |
| `hl rollback` | Rewrites the manifest to an earlier version. |
| `hl translate` | Uses Claude to fill missing and stale keys. It validates the output with `check` and retries once. |

Options:

- `--config <file>`: the config file. The default is `hl.config.json`.
- `--built-at <time>`: `build` only. Overrides `builtAt`.
- `--locale <locale>`: `translate` only. Translates only this locale. Repeat it for more locales.
- `--model <id>`: `translate` only. The Claude model. The default is `claude-sonnet-5-5`.
- `--batch-threshold <n>`: `translate` only. A run that needs more than `n` requests goes through the Message Batches API, at half the price. The default is 20.
- `--target <name>`: `publish` and `rollback`. The target.
- `--to <version>`: `rollback` only. The version to roll back to.

### `hl check`

- It reports, for each locale:
  - messages with syntax errors;
  - keys of the source locale that are missing;
  - keys that are not in the source locale;
  - messages whose argument names, as a set, differ from those of the source message;
  - messages that are empty or only whitespace while the source message is not;
  - messages whose leading or trailing whitespace differs from that of the edge-space reference. See below.
- The edge-space reference is the first locale in `human` whose language puts spaces between words. The rule skips:
  - locales whose language writes without spaces between words: `zh`, `ja`, `th`, `lo`, `km` and `my`;
  - messages where the reference or the message is empty or only whitespace;
  - a missing trailing space when the message ends with an elision apostrophe (`'` or `’`), as in Italian `e l'` or French `de l'`: the elided article joins the next part.
- It also reports map prefixes in `_meta` that match no key, and map entries that take arguments.
- Each problem is one line: `<file>:<key>: <problem>`.
- It exits with 1 when there is a problem.

### `hl build`

For each target, `hl build` writes to `<out>`:

| Path | Content |
| --- | --- |
| `build.json` | `{ "builtAt", "locales": { "<locale>": "<hash>" } }`. `publish` reads it. |
| `v/<hash>/<locale>.json` | The bundle of each locale, for `publish`. |
| `bundled/<locale>.json` | The same bundle, for the app to import. |

- It deletes `<out>/v` and `<out>/bundled` first.
- It writes the TypeScript module when the target has `ts`.
- It writes the Swift files when the target has `swift`.

### `hl translate`

- It translates each locale that is in `locales` and not in `human`.
- It translates the keys of the source locale that are missing or stale in that locale. See "Lock".
- Each request holds up to 100 keys of one namespace and one locale.
- When a run needs more than `--batch-threshold` requests (default 20), it sends them as one Message Batch at half the price.
  - It polls the batch at once, then after 5 seconds, doubling the wait up to one minute. It prints a status line at each poll.
  - It matches each result to its request by `custom_id`. A result that is `errored`, `canceled` or `expired` counts as a key that was not returned.
- Otherwise it calls Claude directly, 4 requests at a time.
- The system prompt is the same for every request, and is marked for prompt caching: 5 minutes for direct calls, 1 hour in a batch.
- Each request gives:
  - the target locale and its CLDR plural categories;
  - each human-written version of each message;
  - the `descriptions` from `_meta`;
  - the glossary terms for the target locale;
  - the style note for the target locale, when `_meta/style.json` has one. Claude follows it.
- Claude translates from `en` when there is one, otherwise from the source locale.
- Each returned message must pass the message rules of `hl check`: it parses, its argument names equal those of the source message, it is not empty, and its edge spaces match the edge-space reference.
  - It retries the keys that fail once, with the reason. The retry goes through a batch when it needs more than `--batch-threshold` requests, otherwise directly.
  - It leaves out the keys that fail again, lists them as `<file>:<key>: <problem>`, and exits with 1.
- It writes each catalog file with sorted keys, and the lock entry of each key that it writes.
- It authenticates with `ANTHROPIC_API_KEY`.
- At the end of a run that sent requests, it prints one line of token usage: `usage: <input> input, <cache write> cache write, <cache read> cache read, <output> output tokens`.

### `hl publish` and `hl rollback`

- `hl publish --target <name>` uploads `<out>` of that target to `<bucket>/<project>/<target>/`, in the publish order above.
  - It skips a bundle that is already in the bucket.
  - Before it uploads anything, it checks that the bytes of each bundle hash to the `<hash>` in its path.
  - Every file has `Content-Type: application/json`.
  - It uploads nothing when a locale in `build.json` has a character other than letters, digits, `-` and `_`, when a hash is not 16 lowercase hex characters, or when a bundle is not JSON with `builtAt` and `messages`.
  - When the current manifest has the same `builtAt` and `locales` as `build.json`, it uploads nothing.
- `hl rollback --target <name> --to <version>` writes the entry `<version>` of `versions.json` as `manifest.json`.
- Both read the store from the standard AWS environment variables:
  - `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`;
  - `AWS_ENDPOINT_URL_S3`, for example `https://<account>.r2.cloudflarestorage.com` for R2;
  - `AWS_REGION`. The default is `auto`.
- Requests use path-style URLs: `<endpoint>/<bucket>/<key>`.

## Hosting

- The default host in the examples is `https://hl.anyknown.com`.
- Any static host that sets the headers above works.
- CORS:
  - Allow `GET` and `HEAD` from `*`.
  - Allow the request header `If-None-Match`.
  - Expose the response header `ETag`.

### Cloudflare R2 with a custom domain

- Set the bucket CORS policy as above.
- The edge cache does not vary by `Origin`.
  - A copy cached from a request without `Origin` has no CORS headers.
  - A browser that then gets this copy blocks the response.
- So add a Transform Rule on the host that always sets these response headers:
  - `Access-Control-Allow-Origin: *`
  - `Access-Control-Expose-Headers: ETag`
  - `Content-Security-Policy: sandbox; default-src 'none'`
  - `X-Content-Type-Options: nosniff`
- The last two stop any object in the bucket from running as a page on the host.
- JSON is not in Cloudflare's default cached extensions.
  - Add a Cache Rule on the host that makes responses eligible for cache.
  - The rule must respect the origin cache headers.

### hl server

- The hl server (`packages/server`) is a Cloudflare Worker. The var `BUNDLES` picks how the bundles reach the apps.
- `worker` (simple mode): the Worker serves `<project>/<target>/manifest.json`, `versions.json` and `v/<hash>/<locale>.json` from its public bucket.
  - It sends the `Cache-Control` and `Content-Type` stored with the object, an `ETag`, and the four headers of the Transform Rule above.
  - It answers 304 to a matching `If-None-Match`, and 404 with `no-store` for a missing object.
  - It answers the CORS preflight with `GET`, `HEAD` and the request header `If-None-Match`.
  - Workers Cache keeps each answer as long as its `Cache-Control` allows, so most reads run neither the Worker nor a bucket read.
  - Each answer has `Vary: X-Forwarded-Proto`, so a plain HTTP request never gets a cached copy and gets the 301 to HTTPS.
  - It runs on `workers.dev`, with no zone rules.
- `edge` (edge mode): a custom domain of the bucket serves the bundles, as above. The Worker shares the bucket's host on these routes: `/mcp*`, `/studio*`, `/api/*`, `/oauth/*` and `/.well-known/oauth-*`. It does not answer bundle paths.
- In both modes, every bundle has the server's origin. A page in the bucket could call the server as the signed-in user.
  - Upload to the bucket only with `hl publish`, `hl rollback` or the server's `publish`. They write only JSON.
  - In edge mode, the Transform Rule above must skip the server's routes, or it replaces the server's own headers. Its expression for `hl.anyknown.com`:

    ```
    (http.host eq "hl.anyknown.com" and not (starts_with(http.request.uri.path, "/mcp") or starts_with(http.request.uri.path, "/studio") or starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/oauth/") or starts_with(http.request.uri.path, "/.well-known/oauth-")))
    ```

- Secrets:
  - `TOKEN_KEY` and `GITHUB_WEBHOOK_SECRET` have at least 32 characters, for example from `openssl rand -hex 32`.
  - `GITHUB_CLIENT_SECRET` and `GITHUB_APP_PRIVATE_KEY` are set.
  - If one of these is missing or too short, the server answers 500 to every request except the bundle reads, and logs its name.
  - `ANTHROPIC_API_KEY` is optional. Without it, a save translates nothing: in the locales that are not in `human`, a changed key keeps its message and a new key gets the human-written message, and their lock entries stay as they were, so these messages are stale. The studio and the MCP instructions say that translation is off, and the server refuses bulk runs.
- The rate-limit binding `ANONYMOUS_LIMIT` allows each IP 20 requests a minute to `/studio/login`, `/oauth/authorize` and `/oauth/register`.
- Plain HTTP gets a 301 to HTTPS before anything else runs.
- Every answer has `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`.
- Every answer except a bundle read has `Cache-Control: no-store` and a `Content-Security-Policy` with `frame-ancestors 'none'`.
