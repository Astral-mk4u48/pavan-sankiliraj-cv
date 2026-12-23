import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import bundledResume from "@/data/resume.json";
import {
  applyQuickCheckin,
  validateResumeData,
  type QuickCheckinInput,
  type ResumeData,
} from "@/lib/resume";

const FILE_PATH = "src/data/resume.json";
const DEFAULT_REPO = "Astral-mk4u48/pavan-sankiliraj-cv";
const DEFAULT_BRANCH = "main";
const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function isSecretValid(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim() || "";
  const repo = process.env.GITHUB_REPO?.trim() || DEFAULT_REPO;
  const branch = process.env.GITHUB_BRANCH?.trim() || DEFAULT_BRANCH;
  const validRepo = REPO_PATTERN.test(repo);
  return {
    token,
    repo,
    branch,
    configured: Boolean(token && validRepo),
    validRepo,
  };
}

interface GitHubContentResponse {
  sha?: string;
  content?: string;
  encoding?: string;
}

interface GitHubCommitResponse {
  commit?: {
    sha?: string;
    html_url?: string;
  };
}

async function fetchGitHubResume(cfg: {
  token: string;
  repo: string;
  branch: string;
}): Promise<{ sha: string; resume: ResumeData } | { error: string; status: number }> {
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${FILE_PATH}?ref=${encodeURIComponent(cfg.branch)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "pavan-sankiliraj-cv",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("[api/resume/update] GitHub GET error:", {
      status: res.status,
      body,
    });
    return {
      error: `Failed to read ${FILE_PATH} from GitHub (HTTP ${res.status}).`,
      status: 502,
    };
  }

  const data = (await res.json()) as GitHubContentResponse;
  if (!data.sha || !data.content) {
    return {
      error: `Unexpected GitHub response reading ${FILE_PATH}.`,
      status: 502,
    };
  }

  try {
    const decoded = Buffer.from(data.content, "base64").toString("utf8");
    const parsed = validateResumeData(JSON.parse(decoded));
    if (!parsed) {
      return {
        error: `Existing ${FILE_PATH} on GitHub failed schema validation.`,
        status: 500,
      };
    }
    return { sha: data.sha, resume: parsed };
  } catch {
    return {
      error: `Failed to parse ${FILE_PATH} from GitHub.`,
      status: 500,
    };
  }
}

export async function POST(request: Request) {
  const adminSecret = process.env.RESUME_ADMIN_SECRET?.trim();
  if (!adminSecret) {
    return NextResponse.json(
      { ok: false, error: "RESUME_ADMIN_SECRET is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    );
  }

  const payload = body as {
    secret?: unknown;
    action?: unknown;
    mode?: unknown;
    quickCheckin?: unknown;
    resume?: unknown;
    commitMessage?: unknown;
  };

  const providedSecret =
    typeof payload.secret === "string"
      ? payload.secret
      : request.headers.get("x-resume-admin-secret") ?? "";

  if (!isSecretValid(providedSecret, adminSecret)) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin passphrase." },
      { status: 401 },
    );
  }

  const gh = getGitHubConfig();

  if (payload.action === "verify") {
    if (gh.configured) {
      const remote = await fetchGitHubResume(gh);
      if (!("error" in remote)) {
        return NextResponse.json({
          ok: true,
          resume: remote.resume,
          githubConfigured: true,
          repo: gh.repo,
          branch: gh.branch,
        });
      }
    }

    return NextResponse.json({
      ok: true,
      resume: bundledResume as ResumeData,
      githubConfigured: gh.configured,
      repo: gh.repo,
      branch: gh.branch,
    });
  }

  if (payload.action !== "save") {
    return NextResponse.json(
      { ok: false, error: "Unsupported action." },
      { status: 400 },
    );
  }

  if (!gh.configured) {
    return NextResponse.json(
      {
        ok: false,
        error: gh.validRepo
          ? "GITHUB_TOKEN is not configured in Vercel environment variables."
          : "GITHUB_REPO must be formatted as owner/repo.",
      },
      { status: 503 },
    );
  }

  const remote = await fetchGitHubResume(gh);
  if ("error" in remote) {
    return NextResponse.json(
      { ok: false, error: remote.error },
      { status: remote.status },
    );
  }

  let nextResume: ResumeData | null = null;
  if (payload.mode === "quick") {
    const checkin =
      typeof payload.quickCheckin === "object" && payload.quickCheckin !== null
        ? (payload.quickCheckin as QuickCheckinInput)
        : {};
    nextResume = applyQuickCheckin(remote.resume, checkin);
  } else if (payload.mode === "full") {
    nextResume = validateResumeData(payload.resume);
    if (nextResume) {
      nextResume.lastUpdated = new Date().toISOString().slice(0, 10);
    }
  } else {
    return NextResponse.json(
      { ok: false, error: "Mode must be 'quick' or 'full'." },
      { status: 400 },
    );
  }

  if (!nextResume) {
    return NextResponse.json(
      { ok: false, error: "Resume data failed validation." },
      { status: 400 },
    );
  }

  const rawMessage =
    typeof payload.commitMessage === "string"
      ? payload.commitMessage.trim().slice(0, 120)
      : "";
  const commitMessage =
    rawMessage ||
    (payload.mode === "quick"
      ? `chore(resume): weekly check-in update (${nextResume.lastUpdated})`
      : `chore(resume): update resume.json (${nextResume.lastUpdated})`);

  const serialized = `${JSON.stringify(nextResume, null, 2)}\n`;
  const putUrl = `https://api.github.com/repos/${gh.repo}/contents/${FILE_PATH}`;

  try {
    const putRes = await fetch(putUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${gh.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "pavan-sankiliraj-cv",
      },
      body: JSON.stringify({
        message: commitMessage,
        content: Buffer.from(serialized, "utf8").toString("base64"),
        sha: remote.sha,
        branch: gh.branch,
        committer: {
          name: "Pavan",
          email: "Pavan.sankiliraj@gmail.com",
        },
      }),
    });

    if (!putRes.ok) {
      const errText = await putRes.text();
      console.error("[api/resume/update] GitHub PUT error:", {
        status: putRes.status,
        body: errText,
      });
      return NextResponse.json(
        {
          ok: false,
          error: `GitHub commit failed (HTTP ${putRes.status}). Ensure GITHUB_TOKEN has contents:write permission.`,
        },
        { status: 502 },
      );
    }

    const commitData = (await putRes.json()) as GitHubCommitResponse;
    return NextResponse.json({
      ok: true,
      resume: nextResume,
      commitSha: commitData.commit?.sha ?? null,
      commitUrl: commitData.commit?.html_url ?? null,
    });
  } catch (err) {
    console.error("[api/resume/update] GitHub PUT fetch failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not reach GitHub REST API." },
      { status: 502 },
    );
  }
}
