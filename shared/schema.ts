import { z } from "zod";

// Schema for repository sync request
export const syncRequestSchema = z.object({
  repoName: z.string()
    .min(1, "Repository name is required")
    .max(100, "Repository name too long")
    .regex(/^[a-zA-Z0-9._-]+$/, "Repository name can only contain letters, numbers, dots, hyphens, and underscores"),
  isPrivate: z.boolean(),
  githubToken: z.string().min(1, "GitHub token is required"),
  commitMessage: z.string().optional().default("Initial commit via GitSync"),
  gitignoreTemplate: z.string().optional().default("none"),
  generateReadme: z.boolean().optional().default(false),
  projectDescription: z.string().optional().default(""),
});

export type SyncRequest = z.infer<typeof syncRequestSchema>;

// Schema for sync response
export const syncResponseSchema = z.object({
  success: z.boolean(),
  repoUrl: z.string().optional(),
  message: z.string(),
  filesUploaded: z.number().optional(),
});

export type SyncResponse = z.infer<typeof syncResponseSchema>;

// File upload metadata
export interface FileWithPath {
  file: File;
  path: string;
}
