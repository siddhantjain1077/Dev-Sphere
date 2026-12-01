"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  GitBranch,
  LockKeyhole,
  Globe,
  Star,
  GitFork,
  ExternalLink,
  Code2,
  AlertCircle,
  RefreshCw,
  GitCommit,
  Eye,
  CircleDot,
  Folder,
  FolderOpen,
  FileCode2,
  ChevronRight,
  Home,
  X,
} from "lucide-react";

import {
  getGitHubRepository,
  getGitHubCommits,
  getGitHubBranches,
  getGitHubContents,
  getGitHubFileContent,
  type GitHubRepositoryDetails,
  type GitHubCommit,
  type GitHubBranch,
  type GitHubContentItem,
  type GitHubFile,
} from "@/lib/api";

interface RepositoryDetailsClientProps {
  owner: string;
  repo: string;
}

export default function RepositoryDetailsClient({
  owner,
  repo,
}: RepositoryDetailsClientProps) {
  const repoName = repo;

  const [repository, setRepository] =
    useState<GitHubRepositoryDetails | null>(null);

  const [commits, setCommits] = useState<GitHubCommit[]>([]);
  const [branches, setBranches] = useState<GitHubBranch[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commitError, setCommitError] = useState("");

  // File Explorer state
  const [currentPath, setCurrentPath] = useState("");
  const [contents, setContents] = useState<GitHubContentItem[]>([]);
  const [explorerLoading, setExplorerLoading] = useState(false);
  const [explorerError, setExplorerError] = useState("");

  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedFile, setSelectedFile] = useState<GitHubFile | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState("");

  const loadRepository = useCallback(async () => {
    setLoading(true);
    setError("");
    setCommitError("");

    try {
      const data = await getGitHubRepository(owner, repoName);
      setRepository(data.repository);

      setSelectedBranch((current) =>
  current || data.repository.default_branch || ""
);
    } catch (err) {
      console.error("Repository details error:", err);
      setError("Unable to load repository details. Please try again.");
      setLoading(false);
      return;
    }

    try {
      const data = await getGitHubCommits(owner, repoName, 10);
      setCommits(data.commits);
    } catch (err) {
      console.error("Repository commits error:", err);
      setCommits([]);
      setCommitError("Unable to load recent commits.");
    } finally {
      setLoading(false);
    }
  }, [owner, repoName]);

  useEffect(() => {
    loadRepository();
  }, [loadRepository]);

  // Load repository branches
  useEffect(() => {
    async function loadBranches() {
      try {
        const data = await getGitHubBranches(owner, repoName);
        setBranches(data.branches);
      } catch (err) {
        console.error("Branches error:", err);
      }
    }

    loadBranches();
  }, [owner, repoName]);

  // Load contents of the current directory
  const loadContents = useCallback(async () => {
    if (!selectedBranch) return;

    setExplorerLoading(true);
    setExplorerError("");

    try {
      const data = await getGitHubContents(
        owner,
        repoName,
        currentPath,
        selectedBranch
      );

      setContents(data.contents);
    } catch (err) {
      console.error("Repository contents error:", err);
      setContents([]);
      setExplorerError("Unable to load repository contents.");
    } finally {
      setExplorerLoading(false);
    }
  }, [owner, repoName, currentPath, selectedBranch]);

  useEffect(() => {
    loadContents();
  }, [loadContents]);

  // Open a file
  async function openFile(item: GitHubContentItem) {
    setSelectedFile(null);
    setFileError("");
    setFileLoading(true);

    try {
      const data = await getGitHubFileContent(
        owner,
        repoName,
        item.path,
        selectedBranch
      );

      setSelectedFile(data.file);
    } catch (err) {
      console.error("File content error:", err);
      setFileError(
        "Unable to open this file. It may be too large or unsupported."
      );
    } finally {
      setFileLoading(false);
    }
  }

  // Navigate into a folder
  function openFolder(item: GitHubContentItem) {
    setCurrentPath(item.path);
    setSelectedFile(null);
    setFileError("");
  }

  // Navigate to a breadcrumb
  function navigateToPath(path: string) {
    setCurrentPath(path);
    setSelectedFile(null);
    setFileError("");
  }

  // Go to parent folder
  function goToParent() {
    if (!currentPath) return;

    const parts = currentPath.split("/");
    parts.pop();

    navigateToPath(parts.join("/"));
  }

  // Change branch
  function changeBranch(branch: string) {
    setSelectedBranch(branch);
    setCurrentPath("");
    setSelectedFile(null);
    setFileError("");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090b] p-8 text-white">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-8 w-48 rounded bg-zinc-800" />
          <div className="mt-8 h-40 rounded-2xl bg-zinc-900" />
          <div className="mt-6 h-48 rounded-2xl bg-zinc-900" />
        </div>
      </main>
    );
  }

  if (error || !repository) {
    return (
      <main className="min-h-screen bg-[#09090b] p-8 text-white">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/github"
            className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to repositories
          </Link>

          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">
            <AlertCircle className="mb-4 text-red-400" size={28} />

            <h2 className="text-xl font-semibold">
              Repository could not be loaded
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              {error || "Something went wrong."}
            </p>

            <button
              onClick={loadRepository}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-200"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const isPrivate =
    repository.private || repository.visibility === "private";

  const breadcrumbs = currentPath
    ? currentPath.split("/").filter(Boolean)
    : [];

  return (
    <main className="min-h-screen bg-[#09090b] px-5 py-8 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/github"
          className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to repositories
        </Link>

        {/* Repository Header */}
        <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-6 md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold md:text-3xl">
                  {repository.name}
                </h1>

                <span className="flex items-center gap-1 rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400">
                  {isPrivate ? (
                    <LockKeyhole size={12} />
                  ) : (
                    <Globe size={12} />
                  )}
                  {isPrivate ? "Private" : "Public"}
                </span>
              </div>

              <p className="text-sm text-zinc-500">
                {repository.full_name}
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-300">
                {repository.description || "No description provided."}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <GitBranch size={14} />
                  {repository.default_branch}
                </span>

                {repository.language && (
                  <span className="flex items-center gap-1.5">
                    <Code2 size={14} />
                    {repository.language}
                  </span>
                )}
              </div>
            </div>

            <a
              href={repository.html_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-zinc-200"
            >
              Open on GitHub
              <ExternalLink size={15} />
            </a>
          </div>
        </section>

        {/* Repository Statistics */}
        <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            icon={<Star size={18} />}
            label="Stars"
            value={repository.stars}
          />

          <StatCard
            icon={<GitFork size={18} />}
            label="Forks"
            value={repository.forks}
          />

          <StatCard
            icon={<CircleDot size={18} />}
            label="Open Issues"
            value={repository.open_issues}
          />

          <StatCard
            icon={<Eye size={18} />}
            label="Watchers"
            value={repository.watchers}
          />
        </section>

        {/* Repository Information */}
        <section className="mt-8 rounded-2xl border border-zinc-800 bg-[#111113] p-6">
          <h2 className="mb-6 text-lg font-semibold">
            Repository Information
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            <InfoItem label="Owner" value={repository.owner} />

            <InfoItem
              label="Programming Language"
              value={repository.language || "Not specified"}
            />

            <InfoItem
              label="Default Branch"
              value={repository.default_branch || "Not available"}
            />

            <InfoItem
              label="Visibility"
              value={repository.visibility || (isPrivate ? "Private" : "Public")}
            />

            <InfoItem
              label="Repository Size"
              value={`${repository.size} KB`}
            />

            <InfoItem
              label="License"
              value={repository.license || "No license"}
            />

            <InfoItem
              label="Created"
              value={formatDate(repository.created_at)}
            />

            <InfoItem
              label="Last Updated"
              value={formatDate(repository.updated_at)}
            />

            <InfoItem
              label="Last Push"
              value={formatDate(repository.pushed_at)}
            />

            <InfoItem
              label="Repository ID"
              value={String(repository.id)}
            />
          </div>
        </section>

        {/* Repository File Explorer */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
          <div className="border-b border-zinc-800 p-5 md:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold">
                  Repository Explorer
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  Browse folders and view source files
                </p>
              </div>

              <div className="flex items-center gap-2">
                <GitBranch size={15} className="text-zinc-400" />

                <select
                  value={selectedBranch}
                  onChange={(e) => changeBranch(e.target.value)}
                  className="max-w-[220px] rounded-lg border border-zinc-700 bg-[#09090b] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-zinc-500"
                >
                  {branches.length === 0 && selectedBranch && (
                    <option value={selectedBranch}>{selectedBranch}</option>
                  )}

                  {branches.map((branch) => (
                    <option key={branch.name} value={branch.name}>
                      {branch.name}
                    </option>
                  ))}
                </select>

                <button
                  onClick={loadContents}
                  title="Refresh files"
                  className="rounded-lg border border-zinc-700 p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >
                  <RefreshCw size={15} />
                </button>
              </div>
            </div>

            {/* Breadcrumbs */}
            <div className="mt-5 flex flex-wrap items-center gap-1 text-sm">
              <button
                onClick={() => navigateToPath("")}
                className={`inline-flex items-center gap-1.5 rounded px-2 py-1 transition ${
                  currentPath === ""
                    ? "text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Home size={14} />
                {repository.name}
              </button>

              {breadcrumbs.map((part, index) => {
                const path = breadcrumbs.slice(0, index + 1).join("/");
                const isLast = index === breadcrumbs.length - 1;

                return (
                  <div
                    key={path}
                    className="flex items-center gap-1"
                  >
                    <ChevronRight
                      size={14}
                      className="text-zinc-600"
                    />

                    <button
                      onClick={() => navigateToPath(path)}
                      className={`rounded px-2 py-1 transition ${
                        isLast
                          ? "text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {part}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* File and Folder Listing */}
          <div className="p-3 md:p-4">
            {explorerLoading ? (
              <div className="space-y-3 p-4">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className="h-10 animate-pulse rounded-lg bg-zinc-900"
                  />
                ))}
              </div>
            ) : explorerError ? (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
                <div className="flex items-center gap-2 text-sm text-red-400">
                  <AlertCircle size={16} />
                  {explorerError}
                </div>

                <button
                  onClick={loadContents}
                  className="mt-3 text-sm text-zinc-300 hover:text-white"
                >
                  Try again
                </button>
              </div>
            ) : contents.length === 0 ? (
              <div className="py-12 text-center">
                <FolderOpen
                  size={32}
                  className="mx-auto mb-3 text-zinc-600"
                />
                <p className="text-sm text-zinc-400">
                  This folder is empty.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {currentPath && (
                  <button
                    onClick={goToParent}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
                  >
                    <FolderOpen size={17} />
                    <span>..</span>
                    <span className="ml-auto text-xs">
                      Parent directory
                    </span>
                  </button>
                )}

                {contents.map((item) => (
                  <button
                    key={item.path}
                    onClick={() =>
                      item.type === "dir"
                        ? openFolder(item)
                        : openFile(item)
                    }
                    className="flex w-full items-center gap-3 rounded-lg border border-transparent px-3 py-3 text-left transition hover:border-zinc-800 hover:bg-zinc-900"
                  >
                    <span className="shrink-0">
                      {item.type === "dir" ? (
                        <Folder
                          size={18}
                          className="text-blue-400"
                        />
                      ) : (
                        <FileCode2
                          size={18}
                          className="text-zinc-400"
                        />
                      )}
                    </span>

                    <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">
                      {item.name}
                    </span>

                    {item.type === "file" && (
                      <span className="shrink-0 text-xs text-zinc-500">
                        {formatFileSize(item.size)}
                      </span>
                    )}

                    {item.type === "dir" && (
                      <ChevronRight
                        size={15}
                        className="shrink-0 text-zinc-600"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* File Viewer */}
        {(fileLoading || fileError || selectedFile) && (
          <section className="mt-6 overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-5 py-4">
              <div className="flex min-w-0 items-center gap-2">
                <FileCode2
                  size={17}
                  className="shrink-0 text-blue-400"
                />

                <h2 className="truncate text-sm font-medium text-zinc-200">
                  {selectedFile?.name || "File Viewer"}
                </h2>
              </div>

              <button
                onClick={() => {
                  setSelectedFile(null);
                  setFileError("");
                }}
                className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
                title="Close file viewer"
              >
                <X size={16} />
              </button>
            </div>

            {fileLoading ? (
              <div className="p-8 text-center">
                <RefreshCw
                  size={20}
                  className="mx-auto animate-spin text-zinc-500"
                />

                <p className="mt-3 text-sm text-zinc-400">
                  Loading file...
                </p>
              </div>
            ) : fileError ? (
              <div className="p-5 text-sm text-amber-400">
                {fileError}
              </div>
            ) : selectedFile ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-5 py-3">
                  <div className="text-xs text-zinc-500">
                    {selectedFile.path}
                    {" · "}
                    {formatFileSize(selectedFile.size)}
                  </div>

                  {selectedFile.html_url && (
                    <a
                      href={selectedFile.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white"
                    >
                      View on GitHub
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>

                <div className="max-h-[650px] overflow-auto bg-[#09090b]">
                  <pre className="p-4 text-xs leading-6 md:text-sm">
                    <code className="text-zinc-300">
                      {selectedFile.content}
                    </code>
                  </pre>
                </div>
              </>
            ) : null}
          </section>
        )}

        {/* Recent Commits */}
        <section className="mt-8 rounded-2xl border border-zinc-800 bg-[#111113] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Recent Commits
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Latest development activity in this repository
              </p>
            </div>

            <button
              onClick={loadRepository}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800"
            >
              <RefreshCw size={13} />
              Refresh
            </button>
          </div>

          {commitError ? (
            <p className="text-sm text-amber-400">{commitError}</p>
          ) : commits.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No commits found for this repository.
            </p>
          ) : (
            <div className="divide-y divide-zinc-800">
              {commits.map((commit) => (
                <CommitItem
                  key={commit.sha}
                  commit={commit}
                />
              ))}
            </div>
          )}

          <a
            href={`${repository.html_url}/commits/${repository.default_branch}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
          >
            View all commits
            <ExternalLink size={14} />
          </a>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111113] p-5">
      <div className="mb-3 flex items-center gap-2 text-zinc-500">
        {icon}
        <span className="text-xs">{label}</span>
      </div>

      <p className="text-2xl font-semibold">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="mb-1 text-xs text-zinc-500">{label}</p>
      <p className="break-all text-sm text-zinc-200">{value}</p>
    </div>
  );
}

function CommitItem({
  commit,
}: {
  commit: GitHubCommit;
}) {
  const message =
    commit.message?.split("\n")[0] || "No commit message";

  return (
    <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800">
        {commit.author_avatar_url ? (
          <img
            src={commit.author_avatar_url}
            alt={commit.author_name || "Commit author"}
            className="h-full w-full object-cover"
          />
        ) : (
          <GitCommit size={17} className="text-zinc-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-medium text-zinc-200">
          {message}
        </p>

        <p className="mt-2 text-xs text-zinc-500">
          {commit.author_login || commit.author_name || "Unknown author"}
          {" · "}
          {formatDate(commit.date)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="font-mono text-xs text-zinc-500">
          {commit.sha.substring(0, 7)}
        </span>

        <a
          href={commit.html_url || "#"}
          target="_blank"
          rel="noreferrer"
          className="text-zinc-500 transition hover:text-white"
          title="View commit on GitHub"
        >
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 B";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateString: string | null | undefined) {
  if (!dateString) return "Not available";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
