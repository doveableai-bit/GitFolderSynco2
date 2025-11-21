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

  async uploadFiles(repoName: string, files: GitHubFile[], commitMessage: string = "Initial commit via GitSync") {
    try {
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

      // Create a tree with all files
      const { data: tree } = await this.octokit.git.createTree({
        owner: this.owner,
        repo: repoName,
        tree: blobs,
      });

      // Check if main branch exists
      let parentSha: string | undefined;
      let branchExists = false;
      
      try {
        const { data: ref } = await this.octokit.git.getRef({
          owner: this.owner,
          repo: repoName,
          ref: "heads/main",
        });
        parentSha = ref.object.sha;
        branchExists = true;
      } catch (error: any) {
        // Branch doesn't exist, will create it
        branchExists = false;
      }

      // Create a commit
      const { data: commit } = await this.octokit.git.createCommit({
        owner: this.owner,
        repo: repoName,
        message: commitMessage,
        tree: tree.sha,
        parents: parentSha ? [parentSha] : [],
      });

      // Create or update the main branch reference
      if (branchExists) {
        await this.octokit.git.updateRef({
          owner: this.owner,
          repo: repoName,
          ref: "heads/main",
          sha: commit.sha,
          force: true,
        });
      } else {
        await this.octokit.git.createRef({
          owner: this.owner,
          repo: repoName,
          ref: "refs/heads/main",
          sha: commit.sha,
        });
      }

      return commit.sha;
    } catch (error: any) {
      throw new Error(`Failed to upload files: ${error.message}`);
    }
  }

  async syncRepository(repoName: string, isPrivate: boolean, files: GitHubFile[], commitMessage?: string) {
    await this.initialize();
    const repo = await this.createRepository(repoName, isPrivate);
    await this.uploadFiles(repoName, files, commitMessage);
    return repo.html_url;
  }
}
