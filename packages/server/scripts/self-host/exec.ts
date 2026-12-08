import { spawn } from "node:child_process"

type Options = { cwd: string; input?: string; live?: boolean }

export function exec(command: string, args: string[], { cwd, input, live }: Options): Promise<string> {
	const output = live ? "inherit" : "pipe"

	const child = spawn(command, args, {
		cwd,
		stdio: [input === undefined ? "inherit" : "pipe", output, output],
	})

	let stdout = ""
	let stderr = ""

	child.stdout?.on("data", (chunk) => (stdout += chunk))
	child.stderr?.on("data", (chunk) => (stderr += chunk))
	child.stdin?.end(input)

	return new Promise((resolve, reject) => {
		child.on("error", reject)
		child.on("close", (code) => {
			if (code === 0) resolve(stdout)
			else reject(new Error(`${[command, ...args].join(" ")} failed.\n${stderr.trim()}`))
		})
	})
}
