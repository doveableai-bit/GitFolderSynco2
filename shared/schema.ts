import { z } from "zod";
import { pgTable, serial, varchar, timestamp, integer, boolean, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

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
  updateExisting: z.boolean().optional().default(false),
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

// Database schema for sync history
export const syncHistory = pgTable("sync_history", {
  id: serial("id").primaryKey(),
  repoName: varchar("repo_name", { length: 100 }).notNull(),
  repoUrl: text("repo_url").notNull(),
  isPrivate: boolean("is_private").notNull(),
  filesCount: integer("files_count").notNull(),
  commitMessage: text("commit_message"),
  gitignoreTemplate: varchar("gitignore_template", { length: 50 }),
  hasReadme: boolean("has_readme").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSyncHistorySchema = createInsertSchema(syncHistory).omit({
  id: true,
  createdAt: true,
});

export type InsertSyncHistory = z.infer<typeof insertSyncHistorySchema>;
export type SyncHistory = typeof syncHistory.$inferSelect;
