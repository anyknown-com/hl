import { z } from "zod"

const countsSchema = z.object({
	processing: z.number(),
	succeeded: z.number(),
	errored: z.number(),
	canceled: z.number(),
	expired: z.number(),
})

const kindSchema = z.enum(["direct", "batch"])

const problemSchema = z.object({ file: z.string(), key: z.string(), issue: z.string() })

export const jobSchema = z.object({
	id: z.string(),
	kind: kindSchema,
	origin: z.enum(["save", "bulk"]),
	by: z.string(),
	createdAt: z.number(),
	updatedAt: z.number(),
	endedAt: z.number().optional(),
	status: z.enum(["running", "done", "failed", "canceled"]),
	locales: z.array(z.string()),
	namespaces: z.array(z.string()),
	messages: z.number(),
	translated: z.number(),
	rejected: z.number(),
	requests: z.number(),
	counts: countsSchema,
	batchId: z.string().optional(),
	usage: z.object({ input: z.number(), cacheWrite: z.number(), cacheRead: z.number(), output: z.number() }),
	cost: z.number(),
	estimate: z.number().optional(),
	commit: z.string().optional(),
	url: z.string().optional(),
	error: z.string().optional(),
})

const entrySchema = z.discriminatedUnion("type", [
	z.object({
		type: z.literal("started"),
		messages: z.number(),
		locales: z.array(z.string()),
		requests: z.number().optional(),
	}),
	z.object({ type: z.literal("submitted"), batchId: z.string(), requests: z.number() }),
	z.object({ type: z.literal("status"), status: z.string(), counts: countsSchema }),
	z.object({
		type: z.literal("rejected"),
		round: z.number(),
		locale: z.string(),
		key: z.string(),
		reason: z.string(),
	}),
	z.object({
		type: z.literal("retry"),
		kind: kindSchema,
		requests: z.number(),
		messages: z.number(),
		batchId: z.string().optional(),
	}),
	z.object({ type: z.literal("skipped"), locale: z.string(), key: z.string(), reason: z.string() }),
	z.object({ type: z.literal("committed"), commit: z.string(), url: z.string(), translated: z.number() }),
	z.object({ type: z.literal("unchanged") }),
	z.object({ type: z.literal("problems"), problems: z.array(problemSchema) }),
	z.object({ type: z.literal("canceled"), by: z.string() }),
	z.object({ type: z.literal("error"), error: z.string() }),
])

export const eventSchema = z.intersection(entrySchema, z.object({ at: z.number() }))

export const jobsSchema = z.object({ jobs: z.array(jobSchema) })

export const foundSchema = z.object({ job: jobSchema, events: z.array(eventSchema) })

export const previewSchema = z.object({
	preview: z.object({
		locales: z.array(z.string()),
		namespaces: z.array(z.string()),
		messages: z.number(),
		requests: z.number(),
		kind: kindSchema,
		estimate: z.number(),
		left: z.number(),
	}),
})

export const startedSchema = z.object({ job: jobSchema })

export const errorSchema = z.object({ error: z.string(), job: jobSchema.optional() }).catch({ error: "" })
