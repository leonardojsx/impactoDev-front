import { apiRequest } from "./api";

export type GithubRepository = {
  id: number;
  name: string;
  fullName: string;
  isPrivate: boolean;
  visibility: string;
  owner: string | null;
  url: string;
  language: string | null;
  defaultBranch: string | null;
  updatedAt: string | null;
};

export type GithubPullRequest = {
  id: number;
  number: number;
  title: string;
  state: string;
  author: string | null;
  sourceBranch: string | null;
  targetBranch: string | null;
  createdAt: string;
  updatedAt: string;
  isMerged: boolean;
  mergedAt: string | null;
  url: string;
  repo: string;
};

export type GithubCommit = {
  sha: string;
  message: string;
  author: string | null;
  date: string | null;
  url: string;
  repo: string;
};

export type ActivityItem = {
  id: string;
  type: "COMMIT" | "PR";
  title: string;
  repo: string;
  author: string | null;
  date: string | null;
  status: string;
  url: string;
};

export async function getRepositories() {
  return apiRequest<GithubRepository[]>("/github/repos", { requiresAuth: true });
}

export async function getPullRequests(owner: string, repo: string) {
  const data = await apiRequest<Omit<GithubPullRequest, "repo">[]>(`/github/pulls/${owner}/${repo}`, {
    requiresAuth: true,
  });

  return data.map((item) => ({ ...item, repo: `${owner}/${repo}` }));
}

export async function getCommits(owner: string, repo: string) {
  const data = await apiRequest<Omit<GithubCommit, "repo">[]>(`/github/commits/${owner}/${repo}`, {
    requiresAuth: true,
  });

  return data.map((item) => ({ ...item, repo: `${owner}/${repo}` }));
}

function getOwnerAndRepo(fullName: string, fallbackOwner?: string | null) {
  const [owner, repo] = fullName.includes("/") ? fullName.split("/") : [fallbackOwner || "", fullName];

  return {
    owner,
    repo,
  };
}

export async function getRepositoriesActivity(days = 30) {
  const repositories = await getRepositories();
  const selectedRepos = repositories.slice(0, 4);

  const pullResults = await Promise.allSettled(
    selectedRepos.map((repo) => {
      const names = getOwnerAndRepo(repo.fullName, repo.owner);
      if (!names.owner || !names.repo) {
        return Promise.resolve([] as GithubPullRequest[]);
      }
      return getPullRequests(names.owner, names.repo);
    })
  );

  const commitResults = await Promise.allSettled(
    selectedRepos.map((repo) => {
      const names = getOwnerAndRepo(repo.fullName, repo.owner);
      if (!names.owner || !names.repo) {
        return Promise.resolve([] as GithubCommit[]);
      }
      return getCommits(names.owner, names.repo);
    })
  );

  const pullRequests = pullResults.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  const commits = commitResults.flatMap((result) => (result.status === "fulfilled" ? result.value : []));

  // Calcular data limite (N dias atrás)
  const now = new Date();
  const dateLimit = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const activity: ActivityItem[] = [
    ...pullRequests
      .filter((pr) => {
        const prDate = pr.mergedAt || pr.updatedAt || pr.createdAt;
        if (!prDate) return false;
        return new Date(prDate) >= dateLimit;
      })
      .map((pr) => ({
        id: `pr-${pr.id}`,
        type: "PR" as const,
        title: `PR #${pr.number}: ${pr.title}`,
        repo: pr.repo,
        author: pr.author,
        date: pr.mergedAt || pr.updatedAt || pr.createdAt,
        status: pr.isMerged ? "Mergeado" : pr.state,
        url: pr.url,
      })),
    ...commits
      .filter((commit) => {
        if (!commit.date) return false;
        return new Date(commit.date) >= dateLimit;
      })
      .map((commit) => ({
        id: `commit-${commit.sha}`,
        type: "COMMIT" as const,
        title: commit.message.split("\n")[0],
        repo: commit.repo,
        author: commit.author,
        date: commit.date,
        status: "Commit",
        url: commit.url,
      })),
  ].sort((a, b) => {
    const first = a.date ? new Date(a.date).getTime() : 0;
    const second = b.date ? new Date(b.date).getTime() : 0;
    return second - first;
  });

  return {
    repositories,
    pullRequests,
    commits,
    activity,
  };
}
