import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { GitHubService, type GitHubFile } from "./github";
import { syncRequestSchema } from "@shared/schema";
import { z } from "zod";
import { gitignoreTemplates } from "./gitignore-templates";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB per file
    files: 1000, // Max 1000 files
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/sync", upload.array("files"), async (req, res) => {
    try {
      // Validate request body
      const { repoName, isPrivate, githubToken, commitMessage, gitignoreTemplate } = syncRequestSchema.parse({
        repoName: req.body.repoName,
        isPrivate: req.body.isPrivate === "true",
        githubToken: req.body.githubToken,
        commitMessage: req.body.commitMessage,
        gitignoreTemplate: req.body.gitignoreTemplate,
      });

      // Get uploaded files
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      // Convert files to GitHub format
      const githubFiles: GitHubFile[] = files.map((file) => {
        // Extract the relative path from the original filename
        // The browser sends webkitRelativePath which includes the folder name
        const relativePath = file.originalname;
        
        return {
          path: relativePath,
          content: file.buffer.toString("base64"),
        };
      });

      // Add .gitignore file if a template was selected
      if (gitignoreTemplate && gitignoreTemplate !== "none" && gitignoreTemplates[gitignoreTemplate]) {
        const gitignoreContent = gitignoreTemplates[gitignoreTemplate];
        githubFiles.push({
          path: ".gitignore",
          content: Buffer.from(gitignoreContent).toString("base64"),
        });
      }

      // Initialize GitHub service with user's token
      const githubService = new GitHubService(githubToken);

      // Sync repository
      const repoUrl = await githubService.syncRepository(
        repoName,
        isPrivate,
        githubFiles,
        commitMessage
      );

      res.json({
        success: true,
        repoUrl,
        message: "Repository created successfully",
        filesUploaded: githubFiles.length,
      });
    } catch (error: any) {
      console.error("Sync error:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: error.errors[0].message,
        });
      }

      res.status(500).json({
        success: false,
        message: error.message || "Failed to sync repository",
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
