
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Activity,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock3,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Sparkles,
  Workflow,
  X,
  Zap,
} from "lucide-react";

import { getProjects, createProject, type Project } from "@/lib/api";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Projects", icon: FolderKanban },
  { label: "GitHub", icon: GitBranch },
  { label: "Automations", icon: Workflow },
  { label: "Activity", icon: Activity },
];

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState("Overview");
  const [command, setCommand] = useState("");

  // Project form states
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);
  const [createError, setCreateError] = useState("");

  // Load projects from FastAPI
  useEffect(() => {
    async function loadProjects() {
      try {
        const data = await getProjects();
        setProjects(data);
        setProjectsError(null);
      } catch (error) {
        console.error("Error loading projects:", error);
        setProjectsError(
          "Unable to load projects. Check your API connection."
        );
      } finally {
        setProjectsLoading(false);
      }
    }

    loadProjects();
  }, []);

  // Create a new project
  async function handleCreateProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!projectName.trim()) {
      setCreateError("Project name is required.");
      return;
    }

    setCreatingProject(true);
    setCreateError("");

    try {
      const newProject = await createProject({
        name: projectName.trim(),
        description: projectDescription.trim(),
        repository_url: repositoryUrl.trim(),
      });

      setProjects((currentProjects) => [
        newProject,
        ...currentProjects,
      ]);

      setProjectName("");
      setProjectDescription("");
      setRepositoryUrl("");
      setShowProjectForm(false);
    } catch (error) {
      console.error("Project creation failed:", error);
      setCreateError(
        error instanceof Error
          ? error.message
          : "Could not create project. Please try again."
      );
    } finally {
      setCreatingProject(false);
    }
  }

  const stats = [
    {
      label: "Total Projects",
      value: String(projects.length).padStart(2, "0"),
      icon: FolderKanban,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "Active Projects",
      value: String(
        projects.filter((project) => project.status === "active").length
      ).padStart(2, "0"),
      icon: Activity,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Automations",
      value: "00",
      icon: Workflow,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Connected Repositories",
      value: "00",
      icon: GitBranch,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#0d0d10] p-5 md:flex md:flex-col">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
              <Zap size={21} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                DevSphere
              </h1>
              <p className="text-xs text-zinc-500">
                Developer Command Center
              </p>
            </div>
          </div>

          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.label;

              return (
                <button
                  key={item.label}
                  onClick={() => {
  if (item.label === "GitHub") {
    window.location.href = "/github";
    return;
  }
  setActiveNav(item.label);
}}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-violet-500/10 text-violet-300"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-violet-500/20 bg-violet-500/[0.06] p-4">
            <div className="mb-3 flex items-center gap-2 text-violet-300">
              <Sparkles size={17} />
              <span className="text-sm font-medium">
                AI Command Center
              </span>
            </div>

            <p className="mb-4 text-xs leading-5 text-zinc-500">
              Your AI-powered development workspace is ready to grow.
            </p>

            <button
              onClick={() =>
                alert("AI integrations will be connected in a later step.")
              }
              className="w-full rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-violet-500"
            >
              Explore AI
            </button>
          </div>

          <button
            onClick={() => setActiveNav("Settings")}
            className="mt-5 flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/[0.04] hover:text-white"
          >
            <Settings size={18} />
            Settings
          </button>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 flex-1">

          {/* Topbar */}
          <header className="flex h-[76px] items-center justify-between border-b border-white/[0.07] px-5 md:px-8">
            <div>
              <p className="text-xs text-zinc-500">
                Workspace / Overview
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                {activeNav === "Overview" ? "Dashboard" : activeNav}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 sm:flex">
                <Search size={15} className="text-zinc-500" />
                <input
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  placeholder="Search workspace..."
                  className="w-36 bg-transparent text-xs text-white outline-none placeholder:text-zinc-600"
                />
              </div>

              <button
                aria-label="Notifications"
                className="rounded-xl border border-white/10 p-2.5 text-zinc-400 hover:bg-white/[0.05]"
              >
                <Bell size={17} />
              </button>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-bold">
                DS
              </div>
            </div>
          </header>

          {/* Dashboard Content */}
          <div className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">

            {/* Welcome */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-sm text-violet-300">
                  Welcome to your workspace
                </p>

                <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                  Your development command center.
                </h1>

                <p className="mt-2 text-sm text-zinc-500">
                  Manage projects, integrations and automations in one place.
                </p>
              </div>

              <button
                onClick={() => {
                  setCreateError("");
                  setShowProjectForm(true);
                }}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-violet-500"
              >
                <Plus size={17} />
                New Project
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/[0.07] bg-[#111114] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-zinc-500">
                        {stat.label}
                      </p>

                      <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                        <Icon size={18} className={stat.color} />
                      </div>
                    </div>

                    <p className="mt-5 text-3xl font-semibold tracking-tight">
                      {stat.value}
                    </p>

                    <p className="mt-2 text-xs text-zinc-600">
                      {stat.label === "Total Projects" ||
                      stat.label === "Active Projects"
                        ? "Live from backend"
                        : "Integration pending"}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Projects and Activity */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

              {/* Projects */}
              <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111114] xl:col-span-2">
                <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
                  <div>
                    <h3 className="font-semibold">Your Projects</h3>
                    <p className="mt-1 text-xs text-zinc-500">
                      Projects retrieved from your database
                    </p>
                  </div>

                  <span className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-400">
                    {projects.length} Projects
                  </span>
                </div>

                <div className="divide-y divide-white/[0.06]">
                  {projectsLoading ? (
                    <p className="p-6 text-sm text-zinc-400">
                      Loading projects...
                    </p>
                  ) : projectsError ? (
                    <div className="p-6">
                      <p className="text-sm text-red-400">
                        {projectsError}
                      </p>

                      <button
                        onClick={() => window.location.reload()}
                        className="mt-3 text-xs text-violet-300 hover:text-violet-200"
                      >
                        Try again
                      </button>
                    </div>
                  ) : projects.length === 0 ? (
                    <p className="p-6 text-sm text-zinc-400">
                      No projects found. Create your first project.
                    </p>
                  ) : (
                    projects.map((project) => (
                      <div
                        key={project.id}
                        className="flex items-start gap-4 p-5 transition hover:bg-white/[0.02]"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/15 text-sm font-bold text-violet-300">
                          {project.name.slice(0, 2).toUpperCase()}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-sm font-medium">
                              {project.name}
                            </h4>

                            <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1 text-[10px] text-emerald-400">
                              <CheckCircle2 size={11} />
                              {project.status}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-zinc-500">
                            {project.description ||
                              "No description provided"}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-zinc-600">
                            <span>Project ID: {project.id}</span>

                            {project.repository_url && (
                              <a
                                href={project.repository_url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1 text-violet-400 hover:text-violet-300"
                              >
                                Repository
                                <ArrowUpRight size={11} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Activity */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#111114]">
                <div className="border-b border-white/[0.07] p-5">
                  <h3 className="font-semibold">Recent Activity</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    Your workspace activity
                  </p>
                </div>

                <div className="space-y-5 p-5">
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
                      <CheckCircle2 size={17} className="text-emerald-400" />
                    </div>

                    <div>
                      <p className="text-sm text-zinc-300">
                        Backend connected
                      </p>
                      <p className="mt-1 text-xs text-zinc-600">
                        FastAPI connection established
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
                      <FolderKanban size={17} className="text-violet-400" />
                    </div>

                    <div>
                      <p className="text-sm text-zinc-300">
                        Projects loaded
                      </p>
                      <p className="mt-1 text-xs text-zinc-600">
                        {projects.length} records retrieved from API
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
                      <Clock3 size={17} className="text-blue-400" />
                    </div>

                    <div>
                      <p className="text-sm text-zinc-300">
                        Workspace initialized
                      </p>
                      <p className="mt-1 text-xs text-zinc-600">
                        DevSphere is running
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mx-5 mb-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <p className="text-xs font-medium text-zinc-300">
                    System status
                  </p>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-xs text-emerald-400">
                      Frontend running
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-xs text-emerald-400">
                      Backend connected
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Command Center */}
            <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.12] to-indigo-500/[0.04] p-6 md:p-8">
              <div className="relative z-10 max-w-2xl">
                <div className="mb-4 flex items-center gap-2 text-violet-300">
                  <Sparkles size={19} />
                  <span className="text-sm font-medium">
                    DevSphere AI Command Center
                  </span>
                </div>

                <h3 className="text-xl font-semibold md:text-2xl">
                  Build smarter. Automate faster.
                </h3>

                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  Your AI development assistant will help you understand
                  projects, generate reports, manage workflows and automate
                  repetitive development tasks.
                </p>

                <button
                  onClick={() =>
                    alert("AI agent integration is coming in a later step.")
                  }
                  className="mt-6 flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-violet-500"
                >
                  <Sparkles size={16} />
                  Open AI Assistant
                  <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
            </div>

            <footer className="border-t border-white/[0.06] pt-5 text-center text-xs text-zinc-600">
              DevSphere Developer Command Center · Version 0.1.0
            </footer>
          </div>
        </section>
      </div>

      {/* New Project Modal */}
      {showProjectForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151519] p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  Create New Project
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Add a project to your DevSphere workspace.
                </p>
              </div>

              <button
                onClick={() => setShowProjectForm(false)}
                disabled={creatingProject}
                aria-label="Close project form"
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Project Name *
                </label>

                <input
                  type="text"
                  required
                  autoFocus
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. My AI Assistant"
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d10] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Describe what this project does..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#0d0d10] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  GitHub Repository URL
                </label>

                <input
                  type="url"
                  value={repositoryUrl}
                  onChange={(e) => setRepositoryUrl(e.target.value)}
                  placeholder="https://github.com/username/repository"
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d10] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
                />
              </div>

              {createError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  {createError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={creatingProject}
                  onClick={() => setShowProjectForm(false)}
                  className="rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/[0.05] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingProject || !projectName.trim()}
                  className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creatingProject ? (
                    "Creating..."
                  ) : (
                    <>
                      <Plus size={16} />
                      Create Project
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
