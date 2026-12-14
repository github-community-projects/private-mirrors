import { Octokit } from 'bot/rest'
import * as z from 'zod'

const octokitSchema = z.custom<Octokit>(
  (value) => typeof value === 'object' && value !== null && 'rest' in value,
  'Must be an Octokit instance',
)

export const SyncReposSchema = z.object({
  source: z.object({
    org: z.string(),
    repo: z.string(),
    branch: z.string(),
    octokit: z.object({
      accessToken: z.string(),
      octokit: octokitSchema,
      installationId: z.string(),
    }),
  }),
  destination: z.object({
    org: z.string(),
    repo: z.string(),
    branch: z.string(),
    octokit: z.object({
      accessToken: z.string(),
      octokit: octokitSchema,
      installationId: z.string(),
    }),
  }),
  removeHeadMergeCommit: z.boolean(),
})

export type SyncReposSchema = z.TypeOf<typeof SyncReposSchema>
