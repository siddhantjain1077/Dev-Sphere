
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GitBranch,
  Search,
  LockKeyhole,
  Globe,
  Star,
  GitFork,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Code2,
} from "lucide-react";

import {
  getGitHubRepositories,
  type GitHubRepository,
} from "@/lib/api";

type RepositoryFilter = "all" | "public" | "private";

export default function GitHubPage() {
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RepositoryFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRepositories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getGitHubRepositories();
      setRepositories(data.repositories);
    } catch (err) {
      console.error("GitHub loading error:", err);
      setError(
        "Unable to load repositories. Check that your AWS backend and SSH tunnel are running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRepositories();
  }, [loadRepositories]);

  const publicCount = repositories.filter((repo) => !repo.private).length;
  const privateCount = repositories.filter((repo) => repo.private).length;

  const filteredRepositories = useMemo(() => {
    return repositories.filter((repo) => {
      const matchesSearch =
        repo.name.toLowerCase().includes(search.toLowerCase()) ||
        repo.full_name.toLowerCase().includes(search.toLowerCase()) ||
        (repo.description || "").toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "public" && !repo.private) ||
        (filter === "private" && repo.private);

      return matchesSearch && matchesFilter;
    });
  }, [repositories, search, filter]);

  function openRepository(repo: GitHubRepository) {
    const [owner, name] = repo.full_name.split("/");

    window.location.href = `/github/${encodeURIComponent(
      owner
    )}/${encodeURIComponent(name)}`;
  }

  return (
    <main className="min-h-screen bg-[#09090b] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm text-emerald-400">
              <GitBranch size={17} />
              GitHub Integration
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Your Repositories
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              Explore and manage your GitHub repositories from DevSphere.
            </p>
          </div>

          <button
            onClick={loadRepositories}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm transition hover:bg-zinc-800 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh repositories
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total repositories"
            value={repositories.length}
            icon={<GitBranch size={20} />}
          />

          <StatCard
            title="Public repositories"
            value={publicCount}
            icon={<Globe size={20} />}
          />

          <StatCard
            title="Private repositories"
            value={privateCount}
            icon={<LockKeyhole size={20} />}
          />
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              type="text"
              placeholder="Search repositories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500"
            />
          </div>

          <div className="flex gap-2">
            {(["all", "public", "private"] as RepositoryFilter[]).map(
              (option) => (
                <button
                  key={option}
                  onClick={() => setFilter(option)}
                  className={`rounded-xl px-4 py-3 text-sm capitalize transition ${
                    filter === option
                      ? "bg-emerald-500 text-black"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800"
                  }`}
                >
                  {option}
                </button>
              )
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900"
              />
            ))}
          </div>
        )}

        {/* Repository cards */}
        {!loading && !error && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                All repositories
              </h2>

              <span className="text-sm text-zinc-500">
                {filteredRepositories.length} results
              </span>
            </div>

            {filteredRepositories.length === 0 ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-12 text-center">
                <GitBranch
                  size={32}
                  className="mx-auto mb-4 text-zinc-500"
                />
                <h3 className="font-semibold">No repositories found</h3>
                <p className="mt-2 text-sm text-zinc-500">
                  Try changing your search or filter.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredRepositories.map((repo) => (
                  <article
                    key={repo.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => openRepository(repo)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        openRepository(repo);
                      }
                    }}
                    className="group flex cursor-pointer flex-col rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-emerald-500/50 hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-xl bg-zinc-800 p-2.5 text-emerald-400">
                          <GitBranch size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {repo.name}
                          </h3>
                          <p className="truncate text-xs text-zinc-500">
                            {repo.full_name}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                          repo.private
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-emerald-500/10 text-emerald-400"
                        }`}
                      >
                        {repo.private ? (
                          <LockKeyhole size={12} />
                        ) : (
                          <Globe size={12} />
                        )}
                        {repo.private ? "Private" : "Public"}
                      </span>
                    </div>

                    <p className="mb-5 line-clamp-2 min-h-10 text-sm text-zinc-400">
                      {repo.description || "No description provided."}
                    </p>

                    <div className="mb-5 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                      {repo.language && (
                        <span className="flex items-center gap-1.5">
                          <Code2 size={14} className="text-sky-400" />
                          {repo.language}
                        </span>
                      )}

                      <span className="flex items-center gap-1.5">
                        <Star size={14} />
                        {repo.stars}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <GitFork size={14} />
                        {repo.forks}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-zinc-800 pt-4">
                      <span className="truncate text-xs text-zinc-500">
                        {repo.default_branch || "No default branch"}
                      </span>

                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 transition hover:text-emerald-300"
                      >
                        Open GitHub
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-zinc-400">{title}</p>
        <div className="text-emerald-400">{icon}</div>
      </div>

      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
