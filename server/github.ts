import { Octokit } from "@octokit/rest";

export interface GitHubFile {
  path: string;
  content: string;
}

export class GitHubService {
  private octokit: Octokit;
  private owner: string;

  constructor(token: string) {
    this.octokit = new Octokit({ auth: token });
    this.owner = "";
  }

  async initialize() {
    try {
      const { data: user } = await this.octokit.users.getAuthenticated();
      this.owner = user.login;
      return this.owner;
    } catch (error: any) {
      throw new Error(`Failed to authenticate with GitHub: ${error.message}`);
    }
  }

  async checkRepositoryExists(name: string): Promise<{ exists: boolean; url?: string }> {
    try {
      const { data: repo } = await this.octokit.repos.get({
        owner: this.owner,
        repo: name,
      });
      return { exists: true, url: repo.html_url };
    } catch (error: any) {
      if (error.status === 404) {
        return { exists: false };
      }
      throw new Error(`Failed to check repository: ${error.message}`);
    }
  }

  async createRepository(name: string, isPrivate: boolean) {
    try {
      const { data: repo } = await this.octokit.repos.createForAuthenticatedUser({
        name,
        private: isPrivate,
        auto_init: false,
      });
      return repo;
    } catch (error: any) {
      if (error.status === 422) {
        throw new Error(`Repository '${name}' already exists`);
      }
      throw new Error(`Failed to create repository: ${error.message}`);
    }
  }

  async uploadFiles(repoName: string, files: GitHubFile[], commitMessage: string = "Initial commit via GitSync", updateMode: boolean = false) {
    try {
      // Detect the default branch
      let defaultBranch = "main";
      let parentSha: string | undefined;
      let branchExists = false;
      let baseTreeSha: string | undefined;
      let existingFiles: Set<string> | undefined;
      
      if (updateMode) {
        try {
          // Get repository info to find default branch
          const { data: repo } = await this.octokit.repos.get({
            owner: this.owner,
            repo: repoName,
          });
          defaultBranch = repo.default_branch;
        } catch (error: any) {
          // Repository doesn't exist yet, will create with main
        }
      }
      
      // Check if default branch exists
      try {
        const { data: ref } = await this.octokit.git.getRef({
          owner: this.owner,
          repo: repoName,
          ref: `heads/${defaultBranch}`,
        });
        parentSha = ref.object.sha;
        branchExists = true;
        
        // If updating, get the current tree to track existing files for deletion
        if (updateMode) {
          const { data: commit } = await this.octokit.git.getCommit({
            owner: this.owner,
            repo: repoName,
            commit_sha: parentSha,
          });
          baseTreeSha = commit.tree.sha;
          
          // Fetch the tree to get list of existing files
          const { data: tree } = await this.octokit.git.getTree({
            owner: this.owner,
            repo: repoName,
            tree_sha: baseTreeSha,
            recursive: "true",
          });
          existingFiles = new Set(tree.tree.filter(item => item.type === "blob").map(item => item.path!));
        }
      } catch (error: any) {
        // Branch doesn't exist, will create it
        branchExists = false;
      }

      // Create blobs for all files
      const blobs = await Promise.all(
        files.map(async (file) => {
          const { data: blob } = await this.octokit.git.createBlob({
            owner: this.owner,
            repo: repoName,
            content: file.content,
            encoding: "base64",
          });
          return {
            path: file.path,
            mode: "100644" as const,
            type: "blob" as const,
            sha: blob.sha,
          };
        })
      );

      // Build tree entries
      const treeEntries: Array<{ path: string; mode: string; type: string; sha: string | null }> = [...blobs];
      
      // If updating, add deletion entries for files that no longer exist
      if (updateMode && existingFiles) {
        const newFiles = new Set(files.map(f => f.path));
        for (const existingFile of existingFiles) {
          if (!newFiles.has(existingFile)) {
            // Add entry with null SHA to delete the file
            treeEntries.push({
              path: existingFile,
              mode: "100644",
              type: "blob",
              sha: null,
            });
          }
        }
      }

      // Create a tree with all files (additions and deletions)
      // If updating, use base_tree to enable deletions via sha:null
      const { data: tree } = await this.octokit.git.createTree({
        owner: this.owner,
        repo: repoName,
        tree: treeEntries,
        base_tree: updateMode && baseTreeSha ? baseTreeSha : undefined,
      });

      // Create a commit with proper parent reference
      const { data: commit } = await this.octokit.git.createCommit({
        owner: this.owner,
        repo: repoName,
        message: commitMessage,
        tree: tree.sha,
        parents: parentSha ? [parentSha] : [],
      });

      // Create or update the default branch reference
      if (branchExists) {
        await this.octokit.git.updateRef({
          owner: this.owner,
          repo: repoName,
          ref: `heads/${defaultBranch}`,
          sha: commit.sha,
        });
      } else {
        await this.octokit.git.createRef({
          owner: this.owner,
          repo: repoName,
          ref: `refs/heads/${defaultBranch}`,
          sha: commit.sha,
        });
      }

      return commit.sha;
    } catch (error: any) {
      throw new Error(`Failed to upload files: ${error.message}`);
    }
  }

  async syncRepository(repoName: string, isPrivate: boolean, files: GitHubFile[], commitMessage?: string, updateExisting: boolean = false) {
    await this.initialize();
    
    let repoUrl: string;
    
    if (updateExisting) {
      // Check if repository exists
      const check = await this.checkRepositoryExists(repoName);
      if (check.exists && check.url) {
        repoUrl = check.url;
      } else {
        // Repository doesn't exist, create it
        const repo = await this.createRepository(repoName, isPrivate);
        repoUrl = repo.html_url;
      }
    } else {
      // Create new repository
      const repo = await this.createRepository(repoName, isPrivate);
      repoUrl = repo.html_url;
    }
    
    await this.uploadFiles(repoName, files, commitMessage, updateExisting);
    return repoUrl;
  }
}
