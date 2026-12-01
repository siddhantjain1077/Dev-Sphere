const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ==============================
// Project Types
// ==============================

export interface Project {
  id: number;
  name: string;
  description: string | null;
  repository_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

// ==============================
// GitHub Repository Types
// ==============================

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  private: boolean;
  default_branch: string | null;
  language: string | null;
  stars: number;
  forks: number;
  updated_at: string | null;
}

export interface GitHubRepositoryResponse {
  success: boolean;
  total: number;
  repositories: GitHubRepository[];
}

export interface GitHubRepositoryDetails {
  id: number;
  name: string;
  full_name: string;
  owner: string;
  description: string | null;
  html_url: string;
  private: boolean;
  visibility: string | null;
  default_branch: string | null;
  language: string | null;
  stars: number;
  forks: number;
  open_issues: number;
  watchers: number;
  size: number;
  created_at: string | null;
  updated_at: string | null;
  pushed_at: string | null;
  license: string | null;
}

export interface GitHubRepositoryDetailsResponse {
  success: boolean;
  repository: GitHubRepositoryDetails;
}

// ==============================
// GitHub Commit Types
// ==============================

export interface GitHubCommit {
  sha: string;
  message: string | null;
  author_name: string | null;
  author_login: string | null;
  author_avatar_url: string | null;
  date: string | null;
  html_url: string | null;
}

export interface GitHubCommitsResponse {
  success: boolean;
  total: number;
  commits: GitHubCommit[];
}

// ==============================
// GitHub Branch Types
// ==============================

export interface GitHubBranch {
  name: string;
  protected: boolean;
  commit_sha: string | null;
}

export interface GitHubBranchesResponse {
  success: boolean;
  total: number;
  branches: GitHubBranch[];
}

// ==============================
// GitHub File Explorer Types
// ==============================

export interface GitHubContentItem {
  name: string;
  path: string;
  type: "file" | "dir";
  size: number;
  sha: string;
  html_url: string | null;
  download_url: string | null;
}

export interface GitHubContentsResponse {
  success: boolean;
  path: string;
  ref: string | null;
  total: number;
  contents: GitHubContentItem[];
}

export interface GitHubFile {
  name: string;
  path: string;
  size: number;
  sha: string;
  html_url: string | null;
  content: string;
}

export interface GitHubFileResponse {
  success: boolean;
  file: GitHubFile;
}

// ==============================
// Project API Functions
// ==============================

// Retrieve all projects
export async function getProjects(): Promise<Project[]> {
  const response = await fetch(`${API_BASE_URL}/projects/`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch projects");
  }

  return response.json();
}

// Retrieve one project by ID
export async function getProject(id: number): Promise<Project> {
  const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch project");
  }

  return response.json();
}

// Create a new project
export async function createProject(project: {
  name: string;
  description?: string;
  repository_url?: string;
}): Promise<Project> {
  const response = await fetch(`${API_BASE_URL}/projects/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(project),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to create project");
  }

  return response.json();
}

// ==============================
// GitHub Repository API Functions
// ==============================

// Retrieve GitHub repositories
export async function getGitHubRepositories(): Promise<GitHubRepositoryResponse> {
  const response = await fetch(`${API_BASE_URL}/github/repositories`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub repositories");
  }

  return response.json();
}

// Retrieve detailed information about one GitHub repository
export async function getGitHubRepository(
  owner: string,
  repo: string
): Promise<GitHubRepositoryDetailsResponse> {
  const response = await fetch(
    `${API_BASE_URL}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub repository details");
  }

  return response.json();
}

// ==============================
// GitHub Commit API Functions
// ==============================

// Retrieve recent commits from a GitHub repository
export async function getGitHubCommits(
  owner: string,
  repo: string,
  limit: number = 10
): Promise<GitHubCommitsResponse> {
  const response = await fetch(
    `${API_BASE_URL}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?limit=${limit}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub commits");
  }

  return response.json();
}

// ==============================
// GitHub Branch API Functions
// ==============================

// Retrieve branches from a GitHub repository
export async function getGitHubBranches(
  owner: string,
  repo: string
): Promise<GitHubBranchesResponse> {
  const response = await fetch(
    `${API_BASE_URL}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub branches");
  }

  return response.json();
}

// ==============================
// GitHub File Explorer Functions
// ==============================

// Retrieve files and folders from a repository directory
export async function getGitHubContents(
  owner: string,
  repo: string,
  path: string = "",
  ref?: string
): Promise<GitHubContentsResponse> {
  const queryParams = new URLSearchParams();

  if (path) {
    queryParams.set("path", path);
  }

  if (ref) {
    queryParams.set("ref", ref);
  }

  const queryString = queryParams.toString();

  const url = `${API_BASE_URL}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents${
    queryString ? `?${queryString}` : ""
  }`;

  const response = await fetch(url, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch repository contents");
  }

  return response.json();
}

// Retrieve the content of a file from a repository
export async function getGitHubFileContent(
  owner: string,
  repo: string,
  path: string,
  ref?: string
): Promise<GitHubFileResponse> {
  const queryParams = new URLSearchParams();

  queryParams.set("path", path);

  if (ref) {
    queryParams.set("ref", ref);
  }

  const url = `${API_BASE_URL}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/file?${queryParams.toString()}`;

  const response = await fetch(url, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch file content");
  }

  return response.json();
}
