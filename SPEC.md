# hl specification

Status: draft for 0.1.0. The code does not implement all of it yet.

hl (human language) hosts the interface text of an app.
There is no server in the read path.
The text lives in one bucket behind a CDN.
Apps read it with the TypeScript or the Swift client.

## Packages

- npm: `@anyknown/hl`.
  - `.` is the browser and server client.
  - `./react` holds the React bindings.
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
| `versions.json` | The history of published versions. | Not read by clients. |

- `<hash>` is the content hash of the bundle.
- The server sends an `ETag` with `manifest.json`.
- A bundle is a flat JSON object. Each key is a full key. Each value is a message.

### Manifest

```json
{
  "version": 12,
  "published": "2026-12-08T09:00:00Z",
  "locales": { "en": "3f9a1c", "zh-Hant": "b20e77" }
}
```

- `version` is an integer that grows by one at each publish.
- `published` is the ISO 8601 UTC time when this version was first published.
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

- A catalog file is `<dir>/<locale>/<namespace>.json`.
- Keys are flat within a namespace.
- The full key is `<namespace>.<key>`.
- A key can contain `/`.
- An optional `<dir>/_meta/<namespace>.json` holds descriptions for translators.
- The `_meta` file can mark a key prefix as a map. See "Map accessors".

## Config: `hl.config.json`

The config names:

- the source locale;
- the locales that people write by hand;
- the targets. Each target lists the namespaces it includes and the files it generates.

## Lock: `hl.lock.json`

- The lock stores the hash of each source message.
- A translation is stale when the hash of its source message changed.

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

`hl build` records `builtAt`, the time of the build, with the bundled catalog.

The client looks up a key in this order:

1. remote messages for the current locale;
2. bundled messages for the current locale;
3. bundled messages for each locale of the fallback chain;
4. bundled messages for the source locale;
5. the key itself.

Remote freshness:

- The client uses a remote bundle only if its version was first published at or after the bundled `builtAt`.
- The client compares the manifest `published` time with `builtAt`.
- So an old publish or a rollback never replaces text that a newer app build ships.

Argument compatibility:

- The client uses a remote message only if it parses.
- The client uses a remote message only if its argument names equal the argument names of the bundled source message.
- Otherwise the client uses the bundled message.

When the meaning of a message changes, give it a new key.
Do not change the meaning under an existing key.
Old app builds would show the new meaning in the old place.

## Typed accessors

`hl build` generates accessors.

- TypeScript: one module. Example: `m.thread.day({ weekday, date })`.
- Swift: plain static functions that look up a key. Example: `L.Thread.day(weekday:date:)`.
  - Swift messages load from bundled JSON at runtime.
  - Messages are never written into Swift source as literals.
- Plural arguments are numbers.
- Other arguments are strings.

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
| `hl check` | Reports syntax errors, missing keys, arguments that do not match the source, and unused arguments. |
| `hl build` | Writes the bundles, the manifest and the typed accessors. The output is deterministic. |
| `hl publish` | Uploads to an S3-compatible store through `aws4fetch`, in the publish order above. |
| `hl rollback` | Rewrites the manifest to an earlier version. |
| `hl translate` | Uses Claude to fill missing and stale keys. It validates the output with `check` and retries once. |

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
- JSON is not in Cloudflare's default cached extensions.
  - Add a Cache Rule on the host that makes responses eligible for cache.
  - The rule must respect the origin cache headers.
