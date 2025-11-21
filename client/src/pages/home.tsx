import { useState, useEffect } from "react";
import { Upload, FolderGit2, Github, ArrowRight, Lock, Unlock, Eye, EyeOff, CheckCircle2, Loader2, FileText, Folder, WifiOff, Wifi, Clock } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";

const gitignoreTemplates = [
  { value: "none", label: "None" },
  { value: "node", label: "Node.js" },
  { value: "react", label: "React" },
  { value: "nextjs", label: "Next.js" },
  { value: "python", label: "Python" },
  { value: "django", label: "Django" },
  { value: "java", label: "Java" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "dotnet", label: ".NET / C#" },
];

export default function Home() {
  const [repoName, setRepoName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [githubToken, setGithubToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [commitMessage, setCommitMessage] = useState("Initial commit via GitSync");
  const [gitignoreTemplate, setGitignoreTemplate] = useState("none");
  const [generateReadme, setGenerateReadme] = useState(false);
  const [projectDescription, setProjectDescription] = useState("");
  const [updateExisting, setUpdateExisting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileCount, setFileCount] = useState(0);
  const [syncedRepoUrl, setSyncedRepoUrl] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { toast } = useToast();

  const syncMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFiles || selectedFiles.length === 0) {
        throw new Error("Please select files to upload");
      }

      const formData = new FormData();
      formData.append("repoName", repoName);
      formData.append("isPrivate", String(isPrivate));
      formData.append("githubToken", githubToken);
      formData.append("commitMessage", commitMessage);
      formData.append("gitignoreTemplate", gitignoreTemplate);
      formData.append("generateReadme", String(generateReadme));
      formData.append("projectDescription", projectDescription);
      formData.append("updateExisting", String(updateExisting));

      const filesArray = Array.from(selectedFiles);
      setFileCount(filesArray.length);
      setUploadProgress(10);

      filesArray.forEach((file) => {
        formData.append("files", file, file.webkitRelativePath || file.name);
      });

      const response = await fetch("/api/sync", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to sync repository");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setSyncedRepoUrl(data.repoUrl);
      toast({
        title: "Success!",
        description: `Repository created with ${data.filesUploaded} files`,
      });
      setUploadProgress(100);
    },
    onError: (error: Error) => {
      toast({
        title: "Sync Failed",
        description: error.message,
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  // Monitor connection status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Simulate progressive upload tracking
  useEffect(() => {
    if (syncMutation.isPending && uploadProgress < 90) {
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev < 30) return prev + 10;
          if (prev < 60) return prev + 5;
          if (prev < 90) return prev + 2;
          return prev;
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [syncMutation.isPending, uploadProgress]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFiles(files);
      setFileCount(files.length);
    }
  };

  const handleSync = () => {
    if (!repoName.trim()) {
      toast({
        title: "Repository name required",
        description: "Please enter a name for your repository",
        variant: "destructive",
      });
      return;
    }

    if (!githubToken.trim()) {
      toast({
        title: "GitHub token required",
        description: "Please enter your GitHub personal access token",
        variant: "destructive",
      });
      return;
    }

    if (!selectedFiles || selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select a folder to upload",
        variant: "destructive",
      });
      return;
    }

    setUploadProgress(0);
    setSyncedRepoUrl(null);
    syncMutation.mutate();
  };

  const handleReset = () => {
    setRepoName("");
    setGithubToken("");
    setCommitMessage("Initial commit via GitSync");
    setGitignoreTemplate("none");
    setGenerateReadme(false);
    setProjectDescription("");
    setUpdateExisting(false);
    setSelectedFiles(null);
    setFileCount(0);
    setUploadProgress(0);
    setSyncedRepoUrl(null);
    setIsPrivate(false);
  };

  // Generate file tree structure
  const getFileTree = () => {
    if (!selectedFiles) return [];
    
    const filesArray = Array.from(selectedFiles);
    const tree: { [key: string]: string[] } = {};
    
    filesArray.forEach((file) => {
      const path = file.webkitRelativePath || file.name;
      const parts = path.split("/");
      
      if (parts.length > 1) {
        const folder = parts[0];
        if (!tree[folder]) tree[folder] = [];
        tree[folder].push(parts.slice(1).join("/"));
      } else {
        if (!tree["."]) tree["."] = [];
        tree["."].push(file.name);
      }
    });
    
    return tree;
  };

  const fileTree = getFileTree();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2" data-testid="container-logo">
              <FolderGit2 className="h-6 w-6 text-primary" data-testid="icon-logo" />
              <span className="text-xl font-bold" data-testid="text-app-name">GitSync</span>
            </div>
            <Link href="/history" data-testid="link-history">
              <Button variant="outline" className="gap-2" data-testid="button-view-history">
                <Clock className="h-4 w-4" />
                <span>View History</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-primary/5 to-background border-b min-h-[60vh] flex items-center" data-testid="section-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6" data-testid="container-hero-content">
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight" data-testid="text-hero-title">
                Sync Your Projects to GitHub Instantly
              </h1>
              <p className="text-xl text-muted-foreground" data-testid="text-hero-subtitle">
                Upload any folder structure and automatically create a new GitHub repository with all your files preserved exactly as they are.
              </p>
              <Button 
                size="lg" 
                className="text-base"
                onClick={() => document.getElementById("sync-section")?.scrollIntoView({ behavior: "smooth" })}
                data-testid="button-start-syncing"
              >
                Start Syncing
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            <div className="flex items-center justify-center" data-testid="container-hero-illustration">
              <div className="flex items-center gap-6 p-8 bg-card rounded-lg border" data-testid="card-sync-flow">
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 bg-primary/10 rounded-lg" data-testid="icon-folder">
                    <FolderGit2 className="h-12 w-12 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground" data-testid="text-source">Your Folder</span>
                </div>
                
                <ArrowRight className="h-8 w-8 text-primary" data-testid="icon-arrow" />
                
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 bg-primary/10 rounded-lg" data-testid="icon-github">
                    <Github className="h-12 w-12 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground" data-testid="text-destination">GitHub Repo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Upload Interface */}
      <section id="sync-section" className="py-12 sm:py-16" data-testid="section-sync">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {syncedRepoUrl ? (
            /* Success State */
            <Card className="max-w-2xl mx-auto" data-testid="card-success">
              <CardContent className="pt-12 pb-8 text-center space-y-6">
                <div className="flex justify-center">
                  <div className="p-4 bg-primary/10 rounded-full" data-testid="container-success-icon">
                    <CheckCircle2 className="h-16 w-16 text-primary" data-testid="icon-success" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold" data-testid="text-success-title">
                    Repository Created Successfully!
                  </h2>
                  <p className="text-muted-foreground" data-testid="text-success-message">
                    Your project has been synced to GitHub with {fileCount} files
                  </p>
                </div>

                <div className="space-y-3" data-testid="container-success-actions">
                  <Button 
                    size="lg" 
                    className="w-full" 
                    asChild
                    data-testid="button-view-repository"
                  >
                    <a href={syncedRepoUrl} target="_blank" rel="noopener noreferrer">
                      <Github className="mr-2 h-5 w-5" />
                      View Repository on GitHub
                    </a>
                  </Button>
                  
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="w-full"
                    onClick={handleReset}
                    data-testid="button-sync-another"
                  >
                    Sync Another Project
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {/* Configuration Panel */}
              <div className="md:col-span-2 space-y-6" data-testid="container-configuration">
                <Card data-testid="card-configuration">
                  <CardHeader>
                    <CardTitle data-testid="text-config-title">Repository Configuration</CardTitle>
                    <CardDescription data-testid="text-config-description">
                      Set up your new GitHub repository
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Repository Name */}
                    <div className="space-y-2" data-testid="field-repo-name">
                      <Label htmlFor="repo-name" className="text-sm font-medium">
                        Repository Name
                      </Label>
                      <Input
                        id="repo-name"
                        placeholder="my-awesome-project"
                        value={repoName}
                        onChange={(e) => setRepoName(e.target.value)}
                        className="font-mono h-12"
                        data-testid="input-repo-name"
                      />
                      <p className="text-xs text-muted-foreground" data-testid="text-repo-name-hint">
                        Letters, numbers, dots, hyphens, and underscores only
                      </p>
                    </div>

                    {/* Update Existing Repository */}
                    <div className="flex items-center gap-2" data-testid="field-update-existing">
                      <Checkbox 
                        id="update-existing" 
                        checked={updateExisting}
                        onCheckedChange={(checked) => setUpdateExisting(checked as boolean)}
                        data-testid="checkbox-update-existing"
                      />
                      <Label htmlFor="update-existing" className="text-sm font-medium cursor-pointer">
                        Update existing repository (if it exists)
                      </Label>
                    </div>

                    {/* Public/Private Toggle */}
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg" data-testid="field-visibility">
                      <div className="flex items-center gap-3">
                        {isPrivate ? (
                          <Lock className="h-5 w-5 text-muted-foreground" data-testid="icon-private" />
                        ) : (
                          <Unlock className="h-5 w-5 text-muted-foreground" data-testid="icon-public" />
                        )}
                        <div className="space-y-0.5">
                          <Label htmlFor="visibility" className="text-sm font-medium" data-testid="label-visibility">
                            Repository Visibility
                          </Label>
                          <p className="text-xs text-muted-foreground" data-testid="text-visibility-hint">
                            {isPrivate ? "Only you can see this repository" : "Anyone can see this repository"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3" data-testid="container-visibility-toggle">
                        <span className="text-sm text-muted-foreground" data-testid="label-public">Public</span>
                        <Switch
                          id="visibility"
                          checked={isPrivate}
                          onCheckedChange={setIsPrivate}
                          data-testid="switch-visibility"
                        />
                        <span className="text-sm font-medium" data-testid="label-private">Private</span>
                      </div>
                    </div>

                    {/* GitHub Token */}
                    <div className="space-y-2" data-testid="field-github-token">
                      <Label htmlFor="github-token" className="text-sm font-medium">
                        GitHub Personal Access Token
                      </Label>
                      <div className="relative">
                        <Input
                          id="github-token"
                          type={showToken ? "text" : "password"}
                          placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                          value={githubToken}
                          onChange={(e) => setGithubToken(e.target.value)}
                          className="font-mono h-12 pr-10"
                          data-testid="input-github-token"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10"
                          onClick={() => setShowToken(!showToken)}
                          data-testid="button-toggle-token"
                        >
                          {showToken ? (
                            <EyeOff className="h-4 w-4" data-testid="icon-hide-token" />
                          ) : (
                            <Eye className="h-4 w-4" data-testid="icon-show-token" />
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground" data-testid="text-token-hint">
                        Required permissions: repo (Full control of private repositories)
                      </p>
                    </div>

                    {/* Commit Message */}
                    <div className="space-y-2" data-testid="field-commit-message">
                      <Label htmlFor="commit-message" className="text-sm font-medium">
                        Commit Message
                      </Label>
                      <Input
                        id="commit-message"
                        placeholder="Initial commit via GitSync"
                        value={commitMessage}
                        onChange={(e) => setCommitMessage(e.target.value)}
                        className="h-12"
                        data-testid="input-commit-message"
                      />
                      <p className="text-xs text-muted-foreground" data-testid="text-commit-hint">
                        Customize the commit message for your initial commit
                      </p>
                    </div>

                    {/* .gitignore Template */}
                    <div className="space-y-2" data-testid="field-gitignore-template">
                      <Label htmlFor="gitignore-template" className="text-sm font-medium">
                        .gitignore Template
                      </Label>
                      <Select value={gitignoreTemplate} onValueChange={setGitignoreTemplate}>
                        <SelectTrigger id="gitignore-template" className="h-12" data-testid="select-gitignore-template">
                          <SelectValue placeholder="Select a template" />
                        </SelectTrigger>
                        <SelectContent data-testid="select-gitignore-content">
                          {gitignoreTemplates.map((template) => (
                            <SelectItem key={template.value} value={template.value} data-testid={`option-gitignore-${template.value}`}>
                              {template.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground" data-testid="text-gitignore-hint">
                        {gitignoreTemplate === "none" 
                          ? "No .gitignore file will be created" 
                          : `Adds a ${gitignoreTemplates.find(t => t.value === gitignoreTemplate)?.label} .gitignore file`}
                      </p>
                    </div>

                    {/* README Generation */}
                    <div className="space-y-3" data-testid="field-readme-generation">
                      <div className="flex items-center gap-2">
                        <Checkbox 
                          id="generate-readme" 
                          checked={generateReadme}
                          onCheckedChange={(checked) => setGenerateReadme(checked as boolean)}
                          data-testid="checkbox-generate-readme"
                        />
                        <Label htmlFor="generate-readme" className="text-sm font-medium cursor-pointer">
                          Generate README.md
                        </Label>
                      </div>
                      {generateReadme && (
                        <div className="space-y-2 pl-6" data-testid="container-readme-options">
                          <Label htmlFor="project-description" className="text-sm font-medium">
                            Project Description (optional)
                          </Label>
                          <Textarea
                            id="project-description"
                            placeholder="Describe your project..."
                            value={projectDescription}
                            onChange={(e) => setProjectDescription(e.target.value)}
                            className="resize-none text-sm"
                            rows={3}
                            data-testid="textarea-project-description"
                          />
                          <p className="text-xs text-muted-foreground" data-testid="text-readme-hint">
                            README will include project name, description, and file structure
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Upload Zone */}
                    <div className="space-y-2" data-testid="field-folder-upload">
                      <Label htmlFor="folder-upload" className="text-sm font-medium">
                        Select Folder
                      </Label>
                      <label
                        htmlFor="folder-upload"
                        className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-xl hover-elevate active-elevate-2 cursor-pointer transition-colors"
                        data-testid="dropzone-folder"
                      >
                        <div className="flex flex-col items-center gap-4 p-6">
                          <div className="p-3 bg-primary/10 rounded-lg" data-testid="icon-upload-zone">
                            <Upload className="h-10 w-10 text-primary" />
                          </div>
                          <div className="text-center space-y-1">
                            <p className="text-sm font-medium" data-testid="text-upload-zone-status">
                              {selectedFiles && selectedFiles.length > 0
                                ? `${selectedFiles.length} files selected`
                                : "Click to browse folders"}
                            </p>
                            <p className="text-xs text-muted-foreground" data-testid="text-upload-hint">
                              All files and folder structure will be preserved
                            </p>
                          </div>
                        </div>
                        <input
                          id="folder-upload"
                          type="file"
                          className="hidden"
                          onChange={handleFileSelect}
                          {...({ webkitdirectory: "", directory: "" } as any)}
                          multiple
                          data-testid="input-folder-upload"
                        />
                      </label>
                    </div>

                    {/* Upload Progress */}
                    {syncMutation.isPending && (
                      <div className="space-y-3 p-4 bg-primary/5 rounded-lg" data-testid="container-upload-progress">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium" data-testid="text-upload-progress-label">Uploading files...</span>
                          <span className="text-sm text-muted-foreground" data-testid="text-upload-count">{fileCount} files</span>
                        </div>
                        <Progress value={uploadProgress} className="h-2" data-testid="progress-upload" />
                        <p className="text-xs text-muted-foreground text-center" data-testid="text-upload-percentage">{uploadProgress}% complete</p>
                      </div>
                    )}

                    {/* Sync Button */}
                    <Button
                      size="lg"
                      className="w-full text-base"
                      onClick={handleSync}
                      disabled={syncMutation.isPending}
                      data-testid="button-sync"
                    >
                      {syncMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" data-testid="icon-syncing" />
                          Syncing to GitHub...
                        </>
                      ) : (
                        <>
                          <Github className="mr-2 h-5 w-5" data-testid="icon-sync" />
                          Create Repository & Sync
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Status Panel */}
              <div className="space-y-6" data-testid="container-status-panel">
                {/* Connection Status */}
                <Card data-testid="card-connection-status">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2" data-testid="text-connection-title">
                      {isOnline ? (
                        <>
                          <Wifi className="h-4 w-4 text-primary" data-testid="icon-online" />
                          Connected
                        </>
                      ) : (
                        <>
                          <WifiOff className="h-4 w-4 text-destructive" data-testid="icon-offline" />
                          Offline
                        </>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground" data-testid="text-connection-message">
                      {isOnline 
                        ? "Ready to sync with GitHub" 
                        : "Check your internet connection"}
                    </p>
                  </CardContent>
                </Card>

                {/* Repository Preview */}
                <Card data-testid="card-repo-preview">
                  <CardHeader>
                    <CardTitle className="text-lg" data-testid="text-preview-title">Repository Preview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2" data-testid="container-preview-name">
                        <Github className="h-5 w-5 text-muted-foreground" />
                        <span className="font-mono text-sm" data-testid="text-preview-name">
                          {repoName || "repository-name"}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2" data-testid="container-preview-visibility">
                        <Badge variant="secondary" data-testid="badge-visibility">
                          {isPrivate ? (
                            <>
                              <Lock className="mr-1 h-3 w-3" />
                              Private
                            </>
                          ) : (
                            <>
                              <Unlock className="mr-1 h-3 w-3" />
                              Public
                            </>
                          )}
                        </Badge>
                      </div>

                      {selectedFiles && selectedFiles.length > 0 && (
                        <div className="pt-3 border-t space-y-2" data-testid="container-file-stats">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground" data-testid="label-file-count">Files</span>
                            <span className="font-medium" data-testid="text-file-count">{selectedFiles.length}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* File Tree Preview */}
                {selectedFiles && selectedFiles.length > 0 && (
                  <Card data-testid="card-file-tree">
                    <CardHeader>
                      <CardTitle className="text-base" data-testid="text-file-tree-title">File Structure</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-48" data-testid="scroll-file-tree">
                        <div className="space-y-2">
                          {Object.entries(fileTree).map(([folder, files]) => (
                            <div key={folder} className="space-y-1" data-testid={`folder-${folder}`}>
                              <div className="flex items-center gap-2 text-sm font-medium">
                                <Folder className="h-4 w-4 text-primary" data-testid={`icon-folder-${folder}`} />
                                <span data-testid={`text-folder-${folder}`}>{folder}</span>
                              </div>
                              <div className="ml-6 space-y-1">
                                {files.slice(0, 5).map((file, idx) => (
                                  <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground" data-testid={`file-${folder}-${idx}`}>
                                    <FileText className="h-3 w-3" data-testid={`icon-file-${folder}-${idx}`} />
                                    <span data-testid={`text-file-${folder}-${idx}`}>{file}</span>
                                  </div>
                                ))}
                                {files.length > 5 && (
                                  <p className="text-xs text-muted-foreground ml-5" data-testid={`text-more-files-${folder}`}>
                                    +{files.length - 5} more files...
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}

                {/* How it works */}
                <Card className="bg-primary/5 border-primary/20" data-testid="card-how-it-works">
                  <CardHeader>
                    <CardTitle className="text-base" data-testid="text-how-it-works-title">How it works</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex gap-3" data-testid="step-1">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold" data-testid="badge-step-1">
                        1
                      </div>
                      <p data-testid="text-step-1">Enter your repository details and GitHub token</p>
                    </div>
                    <div className="flex gap-3" data-testid="step-2">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold" data-testid="badge-step-2">
                        2
                      </div>
                      <p data-testid="text-step-2">Select the folder you want to sync</p>
                    </div>
                    <div className="flex gap-3" data-testid="step-3">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold" data-testid="badge-step-3">
                        3
                      </div>
                      <p data-testid="text-step-3">We'll create the repository and upload all files with the exact structure</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-16" data-testid="footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-muted-foreground">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover-elevate px-3 py-2 rounded-md"
              data-testid="link-github"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
            <span className="hidden sm:inline" data-testid="separator">•</span>
            <a 
              href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover-elevate px-3 py-2 rounded-md"
              data-testid="link-docs"
            >
              How to create a Personal Access Token
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
