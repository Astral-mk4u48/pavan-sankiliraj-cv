import { NextResponse } from "next/server";
import bundledResume from "@/data/resume.json";
import {
  applyQuickCheckin,
  validateResumeData,
  type QuickCheckinInput,
  type ResumeData,
} from "@/lib/resume";
import { verifyResumeAdminAuth } from "@/lib/resume-auth";

const FILE_PATH = "src/data/resume.json";
const DEFAULT_REPO = "Astral-mk4u48/pavan-sankiliraj-cv";
const DEFAULT_BRANCH = "main";
const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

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

function githubHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "pavan-sankiliraj-cv",
  };
}

interface GitHubContentResponse {
  sha?: string;
  content?: string;
}

interface GitHubCommitResponse {
  commit?: {
    sha?: string;
    html_url?: string;
  };
}

async function checkGitHubPushPermission(cfg: {
  token: string;
  repo: string;
}): Promise<boolean> {
  try {
    const res = await fetch(`https://api.github.com/repos/${cfg.repo}`, {
      headers: githubHeaders(cfg.token),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as {
      permissions?: { push?: boolean };
    };
    return Boolean(data.permissions?.push);
  } catch {
    return false;
  }
}

async function fetchGitHubFileSha(
  cfg: { token: string; repo: string; branch: string },
  path: string,
): Promise<string | null> {
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${path}?ref=${encodeURIComponent(cfg.branch)}`;
  const res = await fetch(url, {
    headers: githubHeaders(cfg.token),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as GitHubContentResponse;
  return data.sha ?? null;
}

async function fetchGitHubResume(cfg: {
  token: string;
  repo: string;
  branch: string;
}): Promise<{ sha: string; resume: ResumeData } | { error: string; status: number }> {
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${FILE_PATH}?ref=${encodeURIComponent(cfg.branch)}`;
  const res = await fetch(url, {
    headers: githubHeaders(cfg.token),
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
    token?: unknown;
    action?: unknown;
    mode?: unknown;
    quickCheckin?: unknown;
    resume?: unknown;
    photoUpload?: unknown;
    commitMessage?: unknown;
  };

  const providedSecret =
    typeof payload.secret === "string"
      ? payload.secret
      : request.headers.get("x-resume-admin-secret") ?? undefined;
  const providedToken =
    typeof payload.token === "string"
      ? payload.token
      : request.headers.get("x-resume-magic-token") ?? undefined;

  if (
    !verifyResumeAdminAuth(
      { secret: providedSecret, token: providedToken },
      adminSecret,
    )
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid or expired magic link / passphrase." },
      { status: 401 },
    );
  }

  const gh = getGitHubConfig();

  if (payload.action === "verify") {
    const githubCanPush = gh.configured
      ? await checkGitHubPushPermission(gh)
      : false;

    if (gh.configured) {
      const remote = await fetchGitHubResume(gh);
      if (!("error" in remote)) {
        return NextResponse.json({
          ok: true,
          resume: remote.resume,
          githubConfigured: true,
          githubCanPush,
          repo: gh.repo,
          branch: gh.branch,
        });
      }
    }

    return NextResponse.json({
      ok: true,
      resume: validateResumeData(bundledResume) ?? (bundledResume as ResumeData),
      githubConfigured: gh.configured,
      githubCanPush,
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

  // Optional profile photo upload committed to public/resume-photo.<ext>
  let photoCommitted = false;
  if (payload.photoUpload && typeof payload.photoUpload === "object") {
    const pu = payload.photoUpload as { mimeType?: unknown; base64?: unknown };
    const mimeType = typeof pu.mimeType === "string" ? pu.mimeType.trim() : "";
    const base64 =
      typeof pu.base64 === "string"
        ? pu.base64.replace(/^data:image\/[a-zA-Z+]+;base64,/, "").trim()
        : "";
    const ext = ALLOWED_PHOTO_TYPES[mimeType];
    if (!ext || !base64) {
      return NextResponse.json(
        { ok: false, error: "Profile photo must be JPG, PNG, or WebP." },
        { status: 400 },
      );
    }
    const imageBuf = Buffer.from(base64, "base64");
    if (imageBuf.length === 0 || imageBuf.length > MAX_PHOTO_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Profile photo must be smaller than 2 MB." },
        { status: 400 },
      );
    }

    const photoPath = `public/resume-photo.${ext}`;
    const existingSha = await fetchGitHubFileSha(gh, photoPath);
    const photoRes = await fetch(
      `https://api.github.com/repos/${gh.repo}/contents/${photoPath}`,
      {
        method: "PUT",
        headers: {
          ...githubHeaders(gh.token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `chore(resume): update profile photo (${photoPath})`,
          content: imageBuf.toString("base64"),
          branch: gh.branch,
          ...(existingSha ? { sha: existingSha } : {}),
          committer: {
            name: "Pavan",
            email: "Pavan.sankiliraj@gmail.com",
          },
        }),
      },
    );

    if (!photoRes.ok) {
      const errText = await photoRes.text();
      console.error("[api/resume/update] GitHub photo PUT error:", {
        status: photoRes.status,
        body: errText,
      });
      return NextResponse.json(
        {
          ok: false,
          error: `Photo upload failed (HTTP ${photoRes.status}). Ensure GITHUB_TOKEN has contents:write permission.`,
        },
        { status: 502 },
      );
    }

    nextResume.header.photoUrl = `/resume-photo.${ext}?v=${Date.now()}`;
    nextResume.header.showPhoto = true;
    photoCommitted = true;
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
        ...githubHeaders(gh.token),
        "Content-Type": "application/json",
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
      photoCommitted,
    });
  } catch (err) {
    console.error("[api/resume/update] GitHub PUT fetch failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not reach GitHub REST API." },
      { status: 502 },
    );
  }
}
