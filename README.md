# hl

hl (human language) is a server-less i18n string host. Your interface text lives in one bucket behind a CDN, as immutable per-locale bundles plus a small manifest. Apps ship their strings bundled, show them at once, and pick up published changes in the background. `hl build` generates typed keys for TypeScript and Swift. `hl translate` fills missing languages with Claude. See [SPEC.md](SPEC.md) for the format and protocol.

**Work in progress.** The API and the format can change before 0.1.0.

MIT License.
