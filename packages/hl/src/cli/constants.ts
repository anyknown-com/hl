import { DEFAULT_MODEL } from "../core/translate/constants"

export const DEFAULT_BATCH_THRESHOLD = 20

export const USAGE = `Usage: hl <command> [options]

Commands:
  check       Check every locale of the catalog against the source locale.
  build       Check, then write the bundles, build.json and the TypeScript and Swift accessors of each target.
  translate   Fill the missing and stale messages of each locale that is not in human, with Claude.
              Reads ANTHROPIC_API_KEY.
  publish     Upload the build of --target to its bucket, then point the manifest at it.
  rollback    Point the manifest of --target at --to, an earlier version.

Options:
  --config <file>     The config file. Default: hl.config.json.
  --built-at <time>   An ISO 8601 time for builtAt. Default: the time of the last commit to the catalog.
  --locale <locale>   translate: only this locale. Repeat it for more. Default: every locale not in human.
  --model <id>        translate: the Claude model. Default: ${DEFAULT_MODEL}.
  --batch-threshold <n>
                      translate: send more than n requests as one Message Batch, at half the price. Default: ${DEFAULT_BATCH_THRESHOLD}.
  --target <name>     publish, rollback: the target.
  --to <version>      rollback: the version to roll back to.
  -h, --help          Show this help.

See SPEC.md in https://github.com/anyknown-com/hl.
`

export const DEFAULT_CONFIG = "hl.config.json"

export const MANIFEST = "manifest.json"

export const VERSIONS = "versions.json"

export const BUNDLE_CACHE_CONTROL = "public, max-age=31536000, immutable"

export const MANIFEST_CACHE_CONTROL = "public, max-age=60, stale-while-revalidate=86400"

export const VERSIONS_CACHE_CONTROL = "no-store"
