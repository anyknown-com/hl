# hl

Typed interface text for web and Swift apps, served from one bucket. No server.

```ts
m.home.greeting({ name: "Ada" }) // "Hello, Ada" in en, "Bonjour, Ada" in fr
m.home.inbox({ count: 0 }) // "No messages"
```

```swift
Text(L.Home.inbox(count: 3)) // "3 messages"
```

**Pre-release.** The API and the format can change before 0.1.0.

## Why hl

- **One bucket, no server.** `hl publish` uploads plain JSON files to Cloudflare R2 or any S3-compatible store. A CDN serves them. There is nothing to run or patch.
- **Typed keys in TypeScript and Swift.** `hl build` generates accessors. A wrong key or a missing argument fails the compile.
- **ICU plurals and selects.** Messages use a subset of ICU MessageFormat. Plural rules come from CLDR on both platforms.
- **AI translation.** `hl translate` fills missing and stale keys with Claude. It checks every message it writes.
- **Bundled first.** Apps ship their text and show it at once, also offline. Published fixes arrive in the background, without an app release.

## Quick start

You need Node 22 or later.

### 1. Install

```sh
npm i @anyknown/hl
```

### 2. Add a config and a catalog

`hl.config.json`:

```json
{
	"project": "hello",
	"source": "en",
	"locales": ["en", "fr"],
	"human": ["en", "fr"],
	"catalog": "catalog",
	"targets": {
		"web": { "include": ["home"], "out": "hl/web", "ts": "src/messages.ts", "bucket": "my-hl" }
	}
}
```

`catalog/en/home.json`:

```json
{
	"title": "Welcome",
	"greeting": "Hello, {name}",
	"inbox": "{count, plural, =0 {No messages} one {# message} other {# messages}}"
}
```

`catalog/fr/home.json`:

```json
{
	"title": "Bienvenue",
	"greeting": "Bonjour, {name}",
	"inbox": "{count, plural, =0 {Aucun message} one {# message} other {# messages}}"
}
```

### 3. Check

```sh
npx hl check
```

It prints one line per problem: a syntax error, a missing key, an extra key, or arguments that differ from the source. It prints nothing when the catalog is clean.

### 4. Build

```sh
npx hl build
```

`hl build` stamps each bundle with the time of the last commit that touched the catalog, or with the build time before the first commit. So two builds of one commit give the same bytes. It writes:

| Path | Content |
| --- | --- |
| `src/messages.ts` | The typed accessors. |
| `hl/web/bundled/<locale>.json` | The bundles that the app imports. |
| `hl/web/v/<hash>/<locale>.json` | The same bundles, for `hl publish`. |
| `hl/web/build.json` | The hash of each bundle, for `hl publish`. |

### 5. Use it in React

```tsx
import { createHl } from "@anyknown/hl"
import { HlProvider } from "@anyknown/hl/react"
import { createRoot } from "react-dom/client"
import { App } from "./app"

const locales = ["en", "fr"]

const hl = await createHl({
	project: "hello",
	target: "web",
	baseUrl: "https://hl.example.com",
	locales,
	sourceLocale: "en",
	fallbackLocale: "en",
	bundles: {
		en: () => import("../hl/web/bundled/en.json"),
		fr: () => import("../hl/web/bundled/fr.json"),
	},
})

createRoot(document.getElementById("root")!).render(
	<HlProvider hl={hl} locales={locales}>
		<App />
	</HlProvider>,
)
```

```tsx
import { useHl, useLocale } from "@anyknown/hl/react"
import { createMessages } from "./messages"

export function App() {
	const m = createMessages(useHl())
	const [locale, setLocale, locales] = useLocale()

	return (
		<main>
			<h1>{m.home.title}</h1>
			<p>{m.home.greeting({ name: "Ada" })}</p>
			<p>{m.home.inbox({ count: 3 })}</p>
			<select value={locale} onChange={(event) => setLocale(event.target.value)}>
				{locales.map((code) => (
					<option key={code}>{code}</option>
				))}
			</select>
		</main>
	)
}
```

- `createHl` loads the bundle of the user's locale before the first render. Other locales load later.
- `baseUrl` is the public URL of your bucket. Leave it out to use bundled text only.
- A message without arguments is a property: `m.home.title`.
- A message with arguments is a function: `m.home.greeting({ name })`. Plural arguments are numbers.
- `.parts(args)` returns literal and argument parts, so you can style an argument wherever the translation puts it: `m.home.greeting.parts({ name })`.
- `useHl` and `useLocale` draw the component again when the locale or the text changes.

The full app is in [examples/react-vite](examples/react-vite).

### 6. Use it in SwiftUI

Add the package:

```swift
.package(url: "https://github.com/anyknown-com/hl", from: "0.1.0")
```

Add a target to `hl.config.json`, then run `npx hl build` again:

```json
"apple": { "include": ["home"], "out": "hl/apple", "swift": "App/L", "swiftBundle": "main", "bucket": "my-hl" }
```

- `App/L` gets the generated Swift files. Add them to your app target.
- Add `hl/apple/bundled` to your app target as a folder reference, so the app bundle has a `bundled` folder.
- `"swiftBundle": "main"` reads that folder from `Bundle.main`. In a SwiftPM target that copies `bundled` as a resource, leave it out: the default `module` reads `Bundle.module`.
- `swiftBundledPath` is the path of the folder in the bundle resources. The default is `bundled`.
- The accessors work without setup. Their first read loads the bundled text.
- `fallback` in `hl.config.json` sets the locale for users whose languages the app does not have. The default is `source`.

```swift
import HL
import SwiftUI

@main
struct HelloApp: App {
    init() {
        HLStore.shared.configure(
            project: "hello",
            target: "apple",
            baseURL: URL(string: "https://hl.example.com"),
            locales: ["en", "fr"],
            sourceLocale: "en",
            fallbackLocale: "en",
            bundled: Bundle.main.url(forResource: "bundled", withExtension: nil)!
        )
    }

    var body: some Scene {
        WindowGroup {
            VStack {
                Text(L.Home.title)
                Text(L.Home.greeting(name: "Ada"))
                Text(L.Home.inbox(count: 3))
            }
            .task { await HLStore.shared.refresh() }
        }
    }
}
```

- `configure` adds `baseURL`, so published text reaches the app. It takes over from the bundled-only setup, also after the first read.
- `HLStore` is `Observable`. A view that reads a message draws again when the locale or the text changes.
- `await HLStore.shared.setLocale("fr")` stores the choice. `setLocale(nil)` goes back to the system languages.
- Each accessor with arguments has a parts form: `L.Home.greetingParts(name:)`.
- Swift accessors read messages from the bundled JSON at runtime. No large string literals go into Swift source, so type-checking stays fast.

A SwiftPM version is in [examples/swiftui](examples/swiftui).

### 7. Publish

```sh
AWS_ACCESS_KEY_ID=… AWS_SECRET_ACCESS_KEY=… AWS_ENDPOINT_URL_S3=https://<account>.r2.cloudflarestorage.com npx hl publish --target web
```

`hl publish` uploads `hl/web` to `my-hl/hello/web/`. Apps get the new text the next time they check the manifest: at launch, on a locale change, or when you call `refresh()`. See [Self-hosting](#self-hosting) to set up the bucket.

## Add languages with AI

Add a locale to `locales` but not to `human`. Then run:

```sh
ANTHROPIC_API_KEY=… npx hl translate
```

- It translates each key that is missing, or whose source changed since the last run. `hl.lock.json` tracks the source of each translated key.
- Claude translates from `en` when it exists, with the other human-written locales as context.
- Each message must parse, keep the arguments of the source, not be empty, and keep the leading and trailing spaces of `en` in languages that put spaces between words. Keys that fail get one retry. Keys that fail again are listed, and the command exits with 1.
- A run of more than 20 requests, of up to 100 keys each, goes through the Message Batches API at half the price. `--batch-threshold <n>` changes the limit.
- `catalog/_meta/<namespace>.json` can hold `descriptions` for translators. `catalog/_meta/glossary.json` can fix the translation of a term per locale.
- `--locale ja` translates only one locale. `--model <id>` picks the Claude model.

## How updates reach apps

Each target lives under `<base>/<project>/<target>/` in the bucket:

| Path | Content | `Cache-Control` |
| --- | --- | --- |
| `v/<hash>/<locale>.json` | One bundle. It never changes. | `public, max-age=31536000, immutable` |
| `manifest.json` | The current version: the hash of each locale, and `builtAt`. | `public, max-age=60, stale-while-revalidate=86400` |
| `versions.json` | Every published version. Clients do not read it. | `no-store` |

- `hl publish` uploads new bundles first, then `versions.json`, then `manifest.json`. A client never sees a manifest that points to a missing bundle.
- The client shows bundled text first. Then it fetches `manifest.json` with `If-None-Match`. When the hash of its locale changes, it downloads that bundle, stores it, and draws again. Network errors are silent.
- **The `builtAt` rule.** Each bundle carries `builtAt`, the commit time of its catalog. The client ignores a remote bundle that is older than its bundled text. So an old publish never replaces text that a newer app build ships.
- **The argument rule.** The client uses a remote message only if it parses and has the same argument names as the shipped message. Otherwise it keeps the shipped one.
- When the meaning of a message changes, give it a new key. Old app builds would otherwise show the new meaning in the old place.

### Rollback

```sh
npx hl rollback --target web --to 3
```

- It writes version 3 from `versions.json` as `manifest.json`. It deletes nothing.
- Apps drop their stored copy when the manifest is older than their bundled text. Apps whose bundled text is as old as version 3, or older, get version 3.

## Self-hosting

hl needs a bucket with an S3 API and a CDN in front of it. The CLI uses path-style URLs: `<endpoint>/<bucket>/<key>`. It reads these variables:

| Variable | Value |
| --- | --- |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | A key that can read and write the bucket. |
| `AWS_ENDPOINT_URL_S3` | The S3 endpoint. For R2: `https://<account>.r2.cloudflarestorage.com`. |
| `AWS_REGION` | Optional. The default is `auto`. |

Every host needs this CORS policy: allow `GET` and `HEAD` from any origin, allow the request header `If-None-Match`, and expose the response header `ETag`.

### Cloudflare R2

1. Create a bucket, for example `my-hl`.
2. Connect a custom domain to it, for example `hl.example.com`. This is your `baseUrl`.
3. Set the bucket CORS policy:

   ```json
   [
   	{
   		"AllowedOrigins": ["*"],
   		"AllowedMethods": ["GET", "HEAD"],
   		"AllowedHeaders": ["If-None-Match"],
   		"ExposeHeaders": ["ETag"]
   	}
   ]
   ```

4. Add a **Cache Rule** for the hostname. Set it to "Eligible for cache", and set Edge TTL to use the origin's `Cache-Control` header. Cloudflare does not cache `.json` by default.
5. Add a **Response Header Transform Rule** for the hostname. Use the action "Set static", not "Add", for these headers:
   - `Access-Control-Allow-Origin: *`
   - `Access-Control-Expose-Headers: ETag`
   - `Content-Security-Policy: sandbox; default-src 'none'`
   - `X-Content-Type-Options: nosniff`

   The edge cache does not vary by `Origin`. A copy cached from a request without `Origin` has no CORS headers, and a browser then blocks it. "Set static" adds the headers to every response, exactly once. The last two headers stop any object in the bucket from running as a page on the host.
6. Create an R2 API token with Object Read & Write on the bucket. Use its key pair as `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.

### Any S3-compatible store

1. Create a bucket that accepts path-style requests, for example on MinIO.
2. Put a CDN or a static file server in front of it. It must keep `Cache-Control` and `ETag` from the store, and send the CORS headers above.
3. Set `AWS_ENDPOINT_URL_S3` to the S3 endpoint, and `AWS_REGION` if the store needs one.

## hl server

The hl server is an optional Cloudflare Worker.

- People edit the catalog in a web studio. Agents read and edit it over MCP.
- Each edit is one commit on your repository, with the translations and the generated files.
- In simple mode it serves the bucket itself, on `workers.dev`, with no domain and no zone rules.
- In edge mode it shares the host of your bucket, and apps read only the bucket.

To run your own, follow [packages/server/README.md](packages/server/README.md).

## Compared with other tools

| | hl | [Tolgee](https://tolgee.io) | [Locize](https://www.locize.com) | Plain bundled JSON |
| --- | --- | --- | --- | --- |
| Where apps read text | Your bucket, behind a CDN | Tolgee Content Delivery, or your own S3 or Azure storage [1] | The Locize CDN [2] | The app build |
| What you host | A bucket | A Docker image and PostgreSQL [3] | Nothing: it is a hosted service | Nothing |
| Change text without an app release | Yes | Yes | Yes | No |
| Native Swift SDK | Yes | Yes [4] | No. Its docs sync mobile apps at build time [5] | Not needed |
| Typed keys | TypeScript and Swift, generated by `hl build` | TypeScript, from a hand-written `.d.ts` [6] | TypeScript, through i18next [7] | Only with extra tooling |
| Message format | ICU subset | ICU [8] | i18next JSON. ICU through a plugin [9] | Your choice |
| Machine or AI translation | Claude, with your API key | Google, Amazon, DeepL, and an AI translator [10] | Built in, or with your own keys [11] | No |
| Web editor for translators | No | Yes | Yes | No |
| Price | Free (MIT), plus the bucket | Apache 2.0 core. Some features need a license [12] | Free plan, then paid plans [13] | Free |

Choose Tolgee or Locize when translators need a web editor, reviews or in-context editing. hl has none of these. Its catalog is JSON in your repository, and changes go through your normal code review.

1. [Tolgee: Content Delivery](https://docs.tolgee.io/platform/projects_and_organizations/content_delivery)
2. [Locize: CDN types](https://www.locize.com/docs/integration/cdn-types-standard-vs-pro)
3. [Tolgee: running with Docker](https://docs.tolgee.io/platform/self_hosting/running_with_docker)
4. [Tolgee: iOS SDK](https://docs.tolgee.io/ios-sdk)
5. [Locize: software localization service](https://www.locize.com/software-localization-service)
6. [Tolgee: typed keys](https://docs.tolgee.io/js-sdk/typed_keys)
7. [i18next: TypeScript](https://www.i18next.com/overview/typescript)
8. [Tolgee: ICU message format](https://docs.tolgee.io/platform/translation_process/icu_message_format)
9. [Locize: i18n formats](https://www.locize.com/docs/integration/i18n-formats)
10. [Tolgee: machine translation](https://docs.tolgee.io/platform/translation_process/machine_translation) and [AI translator](https://docs.tolgee.io/platform/translation_process/ai_translator)
11. [Locize: automatic translation](https://www.locize.com/docs/automatic-translation)
12. [Tolgee: self-hosted pricing](https://tolgee.io/pricing/self-hosted)
13. [Locize: pricing](https://www.locize.com/pricing)

Checked against these pages on 2026-12-08.

## Reference

- [SPEC.md](SPEC.md): the catalog, the config, the message syntax, the published layout and the client rules.
- `npx hl --help`: the commands and options.
- npm: [`@anyknown/hl`](https://www.npmjs.com/package/@anyknown/hl). `.` is the client, `./react` holds the React bindings, and `hl` is the CLI.
- SwiftPM: the product `HL`. iOS 17 or later, macOS 14 or later.

## Built by Anyknown

hl is built by [Anyknown](https://anyknown.com) for its web and Mac apps. MIT License.
