import { cacheLife, cacheTag } from "next/cache";
import {
  PROJECTS,
  type ProjectDomain,
  type ProjectItem,
  type ProjectSpec,
  type ProjectStatus,
} from "@/data/portfolio";

export interface BuildDossierItem {
  slug: string;
  title: string;
  year: string;
  domain: ProjectDomain;
  status: ProjectStatus;
  summary: string;
  problem: string;
  architecture: string;
  outcome: string;
  specs: ProjectSpec[];
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  internalRoute?: string;
  primaryLanguage?: string;
  stargazerCount?: number;
  updatedAt?: string;
  readmeSummary?: string;
  source: "local" | "github" | "hybrid";
}

export interface SyncedBuildsResult {
  items: BuildDossierItem[];
  isLiveSync: boolean;
  mode: "live-isr" | "seed-fallback";
  syncedAt: string;
}

interface GitHubRepoNode {
  name: string;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  stargazerCount: number;
  updatedAt: string;
  primaryLanguage: { name: string } | null;
  repositoryTopics?: {
    nodes: Array<{ topic: { name: string } }>;
  };
  object?: {
    text?: string | null;
  } | null;
}

interface GitHubGraphQLResponse {
  data?: {
    user?: {
      pinnedItems?: {
        nodes: Array<GitHubRepoNode | null>;
      };
      repositories?: {
        nodes: Array<GitHubRepoNode | null>;
      };
    };
  };
}

const GITHUB_USERNAME = "Astral-mk4u48";
const WEEKLY_REVALIDATE_SECONDS = 604800; // 7 days
export const GITHUB_CACHE_TAG = "github-projects";

const GITHUB_QUERY = `
query PortfolioBuilds($login: String!) {
  user(login: $login) {
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name
          description
          url
          homepageUrl
          stargazerCount
          updatedAt
          primaryLanguage { name }
          repositoryTopics(first: 12) {
            nodes {
              topic { name }
            }
          }
          object(expression: "HEAD:README.md") {
            ... on Blob {
              text
            }
          }
        }
      }
    }
    repositories(first: 50, privacy: PUBLIC, orderBy: { field: UPDATED_AT, direction: DESC }) {
      nodes {
        name
        description
        url
        homepageUrl
        stargazerCount
        updatedAt
        primaryLanguage { name }
        repositoryTopics(first: 12) {
          nodes {
            topic { name }
          }
        }
        object(expression: "HEAD:README.md") {
          ... on Blob {
            text
          }
        }
      }
    }
  }
}
`;

const ACRONYMS = new Set(["ai", "api", "pty", "cli", "sql", "a4a", "cv", "iot", "ui", "ux", "rls", "sms", "tcp", "udp"]);

// Verified fallback catalog used when GITHUB_TOKEN is unset or GitHub API is unreachable.
const SEED_REPOS: GitHubRepoNode[] = [
  {
    name: "astral-node-telemetry",
    description:
      "Distributed server telemetry monitor streaming live node health, CPU/memory metrics, and daemon status.",
    url: "https://github.com/Astral-mk4u48/astral-node-telemetry",
    homepageUrl: "https://astral-node-telemetry.vercel.app",
    stargazerCount: 0,
    updatedAt: "2026-06-08T13:09:05Z",
    primaryLanguage: { name: "TypeScript" },
  },
  {
    name: "multi-tenant-event-analytics",
    description:
      "Multi-tenant event analytics and cryptographically signed outbound webhook delivery with PostgreSQL RLS and BullMQ.",
    url: "https://github.com/Astral-mk4u48/multi-tenant-event-analytics",
    homepageUrl: "https://multi-tenant-event-analytics.vercel.app",
    stargazerCount: 0,
    updatedAt: "2026-06-08T13:09:05Z",
    primaryLanguage: { name: "TypeScript" },
  },
  {
    name: "pavan-sankiliraj-cv",
    description:
      "Industrial editorial CV isolated from a drivable Three.js and Rapier 3D world at /drive.",
    url: "https://github.com/Astral-mk4u48/pavan-sankiliraj-cv",
    homepageUrl: "https://pavan-sankiliraj-cv.vercel.app",
    stargazerCount: 0,
    updatedAt: "2026-12-22T21:00:00Z",
    primaryLanguage: { name: "TypeScript" },
  },
  {
    name: "aurahealth",
    description:
      "Completed AI-powered personal health platform tracking macros, 400+ exercise guides, and user state charts with Next.js, Supabase, and Gemini 2.5 Flash.",
    url: "https://github.com/Astral-mk4u48/aurahealth",
    homepageUrl: "https://therunehealth.vercel.app/login",
    stargazerCount: 0,
    updatedAt: "2026-06-08T13:09:05Z",
    primaryLanguage: { name: "TypeScript" },
  },
  {
    name: "A4A",
    description:
      "Digital fundraising infrastructure, donation portal routing logic, and campaign web layouts for America 4 Africa.",
    url: "https://github.com/Astral-mk4u48/A4A",
    homepageUrl: "https://a4a-cmsn.vercel.app",
    stargazerCount: 0,
    updatedAt: "2026-06-08T13:10:53Z",
    primaryLanguage: { name: "HTML" },
  },
  {
    name: "Coding-Buds-Tutorial",
    description:
      "Structural codebase, step-by-step programming layouts, and instructional assets built for peer mentorship tracks.",
    url: "https://github.com/Astral-mk4u48/Coding-Buds-Tutorial",
    homepageUrl: "https://coding-buds-demo.vercel.app",
    stargazerCount: 0,
    updatedAt: "2026-06-08T13:10:04Z",
    primaryLanguage: { name: "HTML" },
  },
  {
    name: "streamproxy-pty",
    description:
      "VS Code extension intercepting terminal stdout and parsing embedded JSON payloads with an ANSI-safe state machine into a virtualized side panel.",
    url: "https://github.com/Astral-mk4u48/streamproxy-pty",
    homepageUrl: null,
    stargazerCount: 0,
    updatedAt: "2026-06-08T13:09:05Z",
    primaryLanguage: { name: "TypeScript" },
  },
];

// Curated physical, hardware, and non-profit entries that always appear alongside GitHub repos.
const LOCAL_FLAGSHIP_SLUGS = [
  "morphing-lattice-tumbleweed-rover",
  "astral-node-telemetry",
  "water-the-willow",
  "esp32-microcontroller-frameworks",
  "astral-node",
];

// Map verified GitHub repo names to curated local dossier entries for rich Problem/Architecture/Outcome metadata.
const REPO_TO_CURATED_SLUG: Record<string, string> = {
  "astral-node-telemetry": "astral-node-telemetry",
  "multi-tenant-event-analytics": "multi-tenant-event-analytics",
  "pavan-sankiliraj-cv": "pavan-sankiliraj-cv",
  aurahealth: "rune-health",
  a4a: "a4a-platform",
  "coding-buds-tutorial": "coding-buds-platform",
};

function normalizeUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return undefined;
  // Filter out offline custom domains so broken links never sneak in from GitHub homepages.
  if (
    trimmed.includes("waterthewillow.org") ||
    trimmed.includes("itinerove.com") ||
    trimmed.includes("myrunehealth.vercel.app")
  ) {
    return undefined;
  }
  return trimmed;
}

function formatRepoTitle(name: string): string {
  return name
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function extractReadmeSummary(markdown?: string | null): string | undefined {
  if (!markdown) return undefined;

  let cleaned = markdown
    // Remove fenced code blocks
    .replace(/```[\s\S]*?```/g, " ")
    // Remove HTML comments and tags (including badge wrappers)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    // Remove markdown images and badges
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    // Convert markdown links [label](url) to label
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Strip markdown headings, blockquotes, and list markers
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !line.startsWith("#") &&
        !line.startsWith("|") &&
        !line.startsWith("---") &&
        !line.startsWith("===") &&
        !/^[-*]\s*(license|mit|copyright)\b/i.test(line),
    )
    .map((line) => line.replace(/^[-*>]\s+/, "").replace(/[`*_~]/g, ""))
    .join(" ");

  cleaned = cleaned.replace(/\s+/g, " ").trim();
  if (cleaned.length < 24) return undefined;

  const sentences = cleaned.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    const joined = sentences.slice(0, 2).join(" ").trim();
    return joined.length > 260 ? `${joined.slice(0, 257).trimEnd()}...` : joined;
  }

  return cleaned.length > 260 ? `${cleaned.slice(0, 257).trimEnd()}...` : cleaned;
}

function getRepoTopics(repo?: GitHubRepoNode): string[] {
  if (!repo?.repositoryTopics?.nodes) return [];
  return repo.repositoryTopics.nodes
    .map((n) => n.topic.name.trim())
    .filter((name) => name.length > 0 && name.toLowerCase() !== "portfolio-featured");
}

function inferDomainFromRepo(repo: GitHubRepoNode): ProjectDomain {
  const haystack = `${repo.name} ${repo.description ?? ""} ${getRepoTopics(repo).join(" ")}`.toLowerCase();
  if (
    haystack.includes("esp32") ||
    haystack.includes("iot") ||
    haystack.includes("rover") ||
    haystack.includes("hardware") ||
    haystack.includes("robotics")
  ) {
    return "Hardware & Robotics";
  }
  if (
    haystack.includes("telemetry") ||
    haystack.includes("webhook") ||
    haystack.includes("analytics") ||
    haystack.includes("pty") ||
    haystack.includes("redis") ||
    haystack.includes("docker") ||
    haystack.includes("node") ||
    haystack.includes("infra")
  ) {
    return "Infrastructure";
  }
  return "Full-Stack & AI";
}

function yearFromIso(iso: string): string {
  const y = Number(iso.slice(0, 4));
  return Number.isFinite(y) && y > 2000 ? String(y) : "2026";
}

function toDossierFromProject(
  project: ProjectItem,
  repo?: GitHubRepoNode,
): BuildDossierItem {
  const readmeSummary = extractReadmeSummary(repo?.object?.text);
  // Curated liveUrl/repoUrl always take precedence over GitHub metadata so fixes stick.
  const resolvedLiveUrl = normalizeUrl(project.liveUrl ?? repo?.homepageUrl);
  const resolvedRepoUrl = project.repoUrl
    ? normalizeUrl(project.repoUrl)
    : repo?.url
      ? normalizeUrl(repo.url)
      : undefined;

  return {
    slug: project.slug,
    title: project.title,
    year: project.year,
    domain: project.domain,
    status: project.status,
    summary: project.summary,
    problem: project.problem,
    architecture: project.architecture,
    outcome: project.outcome,
    specs: project.specs,
    stack: project.stack,
    liveUrl: resolvedLiveUrl,
    repoUrl: resolvedRepoUrl,
    internalRoute: project.internalRoute,
    primaryLanguage: repo?.primaryLanguage?.name,
    stargazerCount: repo?.stargazerCount,
    updatedAt: repo?.updatedAt,
    readmeSummary,
    source: repo ? "hybrid" : "local",
  };
}

function toDossierFromUnknownRepo(repo: GitHubRepoNode): BuildDossierItem {
  const slug = repo.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const liveUrl = normalizeUrl(repo.homepageUrl);
  const lang = repo.primaryLanguage?.name ?? "TypeScript";
  const topics = getRepoTopics(repo);
  const readmeSummary = extractReadmeSummary(repo.object?.text);
  const year = yearFromIso(repo.updatedAt);
  const stack = Array.from(
    new Set([lang, ...topics.slice(0, 5), ...(liveUrl ? ["Vercel"] : [])]),
  );

  return {
    slug,
    title: formatRepoTitle(repo.name),
    year,
    domain: inferDomainFromRepo(repo),
    status: liveUrl ? "LIVE" : "REPO",
    summary:
      repo.description ??
      readmeSummary ??
      "Public repository synced weekly from GitHub via Next.js ISR.",
    problem:
      repo.description ??
      "Public engineering repository maintained on GitHub (@Astral-mk4u48) and surfaced via weekly GraphQL sync.",
    architecture:
      readmeSummary ??
      `Implemented primarily in ${lang}${topics.length > 0 ? ` (${topics.slice(0, 4).join(", ")})` : ""} with source history on GitHub.`,
    outcome: liveUrl
      ? "Deployed live and linked directly from GitHub repository metadata."
      : "Published as an open-source repository on GitHub.",
    specs: [
      { label: "Language", value: lang },
      { label: "Stars", value: String(repo.stargazerCount) },
      { label: "Updated", value: repo.updatedAt.slice(0, 10) },
      { label: "Sync", value: "GitHub Weekly ISR" },
    ],
    stack,
    liveUrl,
    repoUrl: repo.url,
    primaryLanguage: lang,
    stargazerCount: repo.stargazerCount,
    updatedAt: repo.updatedAt,
    readmeSummary,
    source: "github",
  };
}

function deduplicateRepos(
  nodes: Array<GitHubRepoNode | null | undefined>,
): GitHubRepoNode[] {
  const map = new Map<string, GitHubRepoNode>();
  for (const node of nodes) {
    if (!node || !node.name || !node.url) continue;
    const key = node.name.toLowerCase();
    if (!map.has(key)) {
      map.set(key, node);
    }
  }
  return Array.from(map.values());
}

async function fetchGitHubRepos(): Promise<{
  repos: GitHubRepoNode[];
  isLiveSync: boolean;
}> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    return { repos: SEED_REPOS, isLiveSync: false };
  }

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "pavan-sankiliraj-cv",
      },
      body: JSON.stringify({
        query: GITHUB_QUERY,
        variables: { login: GITHUB_USERNAME },
      }),
      next: {
        revalidate: WEEKLY_REVALIDATE_SECONDS,
        tags: [GITHUB_CACHE_TAG],
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return { repos: SEED_REPOS, isLiveSync: false };
    }

    const payload = (await response.json()) as GitHubGraphQLResponse;
    const user = payload.data?.user;
    if (!user) {
      return { repos: SEED_REPOS, isLiveSync: false };
    }

    const pinned = user.pinnedItems?.nodes ?? [];
    const tagged = (user.repositories?.nodes ?? []).filter((repo) =>
      Boolean(
        repo?.repositoryTopics?.nodes?.some(
          (t) => t.topic.name.toLowerCase() === "portfolio-featured",
        ),
      ),
    );

    const merged = deduplicateRepos([...pinned, ...tagged]);
    if (merged.length === 0) {
      return { repos: SEED_REPOS, isLiveSync: false };
    }

    return { repos: merged, isLiveSync: true };
  } catch {
    return { repos: SEED_REPOS, isLiveSync: false };
  }
}

export async function getSyncedBuilds(): Promise<SyncedBuildsResult> {
  "use cache";
  cacheTag(GITHUB_CACHE_TAG);
  cacheLife({
    revalidate: WEEKLY_REVALIDATE_SECONDS,
    stale: 86400,
    expire: 2592000,
  });

  const { repos, isLiveSync } = await fetchGitHubRepos();
  const repoByKey = new Map<string, GitHubRepoNode>();
  for (const repo of repos) {
    repoByKey.set(repo.name.toLowerCase(), repo);
  }

  const usedSlugs = new Set<string>();
  const usedRepoNames = new Set<string>();
  const items: BuildDossierItem[] = [];

  for (const slug of LOCAL_FLAGSHIP_SLUGS) {
    const project = PROJECTS.find((p) => p.slug === slug);
    if (!project) continue;

    const matchingEntry = Object.entries(REPO_TO_CURATED_SLUG).find(
      ([, mappedSlug]) => mappedSlug === slug,
    );
    const repo = matchingEntry ? repoByKey.get(matchingEntry[0]) : undefined;
    if (repo) {
      usedRepoNames.add(repo.name.toLowerCase());
    }
    usedSlugs.add(project.slug);
    items.push(toDossierFromProject(project, repo));
  }

  for (const repo of repos) {
    const key = repo.name.toLowerCase();
    if (usedRepoNames.has(key)) continue;

    const curatedSlug = REPO_TO_CURATED_SLUG[key];
    if (curatedSlug && !usedSlugs.has(curatedSlug)) {
      const project = PROJECTS.find((p) => p.slug === curatedSlug);
      if (project) {
        usedSlugs.add(curatedSlug);
        usedRepoNames.add(key);
        items.push(toDossierFromProject(project, repo));
        continue;
      }
    }

    if (key === "coding-buds" && usedSlugs.has("coding-buds-platform")) {
      continue;
    }

    usedRepoNames.add(key);
    items.push(toDossierFromUnknownRepo(repo));
  }

  return {
    items,
    isLiveSync,
    mode: isLiveSync ? "live-isr" : "seed-fallback",
    syncedAt: new Date().toISOString().slice(0, 10),
  };
}
