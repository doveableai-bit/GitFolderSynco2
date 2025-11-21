import { Clock, ExternalLink, Lock, Unlock, FileText, GitBranch } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import type { SyncHistory } from "@shared/schema";

export default function History() {
  const { data: history, isLoading } = useQuery<SyncHistory[]>({
    queryKey: ["/api/history"],
  });

  const formatDate = (dateString: Date | string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" data-testid="link-home">
              <Button variant="ghost" className="gap-2" data-testid="button-back-home">
                <GitBranch className="h-5 w-5" />
                <span className="font-semibold">GitSync</span>
              </Button>
            </Link>
            <h1 className="text-xl font-semibold" data-testid="text-page-title">Sync History</h1>
            <div className="w-24" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          {/* Page Header */}
          <div className="space-y-2" data-testid="container-page-header">
            <h2 className="text-3xl font-bold tracking-tight" data-testid="text-header-title">
              Repository Sync History
            </h2>
            <p className="text-muted-foreground" data-testid="text-header-description">
              View all repositories you've synced to GitHub using GitSync
            </p>
          </div>

          {/* History List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12" data-testid="container-loading">
              <p className="text-muted-foreground" data-testid="text-loading">Loading sync history...</p>
            </div>
          ) : !history || history.length === 0 ? (
            <Card data-testid="card-empty-state">
              <CardContent className="flex flex-col items-center justify-center py-12 space-y-3">
                <FileText className="h-12 w-12 text-muted-foreground/50" data-testid="icon-empty" />
                <p className="text-muted-foreground" data-testid="text-empty-message">
                  No sync history yet. Start by syncing your first repository!
                </p>
                <Link href="/" data-testid="link-get-started">
                  <Button data-testid="button-get-started">Get Started</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="h-[600px]" data-testid="scroll-history-list">
              <div className="space-y-4">
                {history.map((item) => (
                  <Card key={item.id} className="hover-elevate" data-testid={`card-history-${item.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-xl" data-testid={`text-repo-name-${item.id}`}>
                              {item.repoName}
                            </CardTitle>
                            {item.isPrivate ? (
                              <Badge variant="secondary" className="gap-1" data-testid={`badge-private-${item.id}`}>
                                <Lock className="h-3 w-3" />
                                Private
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="gap-1" data-testid={`badge-public-${item.id}`}>
                                <Unlock className="h-3 w-3" />
                                Public
                              </Badge>
                            )}
                          </div>
                          <CardDescription className="flex items-center gap-1" data-testid={`text-date-${item.id}`}>
                            <Clock className="h-3 w-3" />
                            {formatDate(item.createdAt)}
                          </CardDescription>
                        </div>
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid={`link-repo-${item.id}`}
                        >
                          <Button variant="outline" size="sm" className="gap-2" data-testid={`button-view-repo-${item.id}`}>
                            <span>View on GitHub</span>
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </a>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid={`container-stats-${item.id}`}>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground" data-testid={`label-files-${item.id}`}>Files</p>
                          <p className="text-sm font-medium" data-testid={`text-files-count-${item.id}`}>
                            {item.filesCount}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground" data-testid={`label-gitignore-${item.id}`}>.gitignore</p>
                          <p className="text-sm font-medium" data-testid={`text-gitignore-${item.id}`}>
                            {item.gitignoreTemplate || "None"}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground" data-testid={`label-readme-${item.id}`}>README</p>
                          <p className="text-sm font-medium" data-testid={`text-readme-${item.id}`}>
                            {item.hasReadme ? "Yes" : "No"}
                          </p>
                        </div>
                        <div className="space-y-1 col-span-2 md:col-span-1">
                          <p className="text-xs text-muted-foreground" data-testid={`label-commit-${item.id}`}>Commit</p>
                          <p className="text-sm font-medium truncate" data-testid={`text-commit-message-${item.id}`}>
                            {item.commitMessage || "Initial commit"}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </main>
    </div>
  );
}
