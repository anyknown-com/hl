#!/usr/bin/env node
const USAGE = `Usage: hl <command>

Commands (not implemented yet):
  check      Check catalogs: syntax, missing keys, argument names.
  build      Write bundles, the manifest and typed accessors.
  publish    Upload bundles, then the manifest, to an S3-compatible bucket.
  rollback   Point the manifest at an earlier version.
  translate  Fill missing or stale keys with Claude.

See SPEC.md in https://github.com/anyknown-com/hl.
`

const command = process.argv[2]

if (command === undefined || command === "help" || command === "--help" || command === "-h") {
	process.stdout.write(USAGE)
} else {
	process.stderr.write(`hl: "${command}" is not implemented yet.\n\n${USAGE}`)
	process.exitCode = 1
}
