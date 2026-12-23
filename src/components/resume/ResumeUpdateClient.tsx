"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  applyQuickCheckin,
  type QuickCheckinInput,
  type ResumeData,
  type SkillCategory,
} from "@/lib/resume";
import { ResumeSheet } from "@/components/resume/ResumeSheet";
import "@/styles/resume-print.css";

interface PendingPhoto {
  mimeType: string;
  base64: string;
  dataUrl: string;
  fileName: string;
}

interface SaveResult {
  ok: boolean;
  commitSha?: string | null;
  commitUrl?: string | null;
  photoCommitted?: boolean;
  error?: string;
}

interface ProjectPreset {
  id: string;
  label: string;
  stack: string;
  linkLabel: string;
  bullets: string;
}

const PROJECT_PRESETS: ProjectPreset[] = [
  {
    id: "webapp",
    label: "GitHub / Full-Stack Web App",
    stack: "Next.js, TypeScript, PostgreSQL, Vercel",
    linkLabel: "Live / GitHub",
    bullets:
      "Architected full-stack web application with typed API routes, responsive UI, and secure database policies.\nDeployed on Vercel with automated builds and measurable latency/reliability improvements.",
  },
  {
    id: "hardware",
    label: "Hardware / Robotics / Embedded",
    stack: "ESP32-S3, C++, MicroPython, I2C/Sensors, CAD",
    linkLabel: "Hardware Build",
    bullets:
      "Designed and wired custom embedded hardware integrating sensor polling, microcontroller logic, and 3D-printed mounts.\nOptimized non-blocking firmware loops for responsive readout and reliable power efficiency.",
  },
  {
    id: "ai",
    label: "AI / ML / Automation",
    stack: "Python, PyTorch, LangGraph, FastAPI, Ollama",
    linkLabel: "Demo / Repo",
    bullets:
      "Built automated AI pipeline transforming unstructured inputs into validated structured outputs and workflows.\nBenchmarked model accuracy, latency, and fallback reliability across test cases.",
  },
  {
    id: "research",
    label: "Competition / Research",
    stack: "Python, Data Analysis, CAD, Experimental Design",
    linkLabel: "Research",
    bullets:
      "Conducted controlled engineering research testing design iterations with quantitative efficiency measurements.\nPresented architecture, methodology, and validated results to judges and technical reviewers.",
  },
];

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

function makeEmptyQuick(base?: ResumeData): QuickCheckinInput {
  return {
    profile: {
      tagline: base?.header.tagline ?? "",
      location: base?.header.location ?? "",
      website: base?.header.website ?? "",
      github: base?.header.github ?? "",
      linkedin: base?.header.linkedin ?? "",
      showPhoto: base?.header.showPhoto ?? false,
      hidePhotoOnPrint: base?.header.hidePhotoOnPrint ?? false,
    },
    education: { coursework: "", notes: "" },
    newExperience: {
      role: "",
      organization: "",
      dates: "",
      location: base?.header.location ?? "Coppell, TX",
      bullets: [],
    },
    newProject: {
      title: "",
      stack: "",
      linkLabel: "",
      linkUrl: "",
      bullets: [],
    },
    newSkill: { category: "frameworksAndTools", name: "" },
    taekwondoBelt: "",
    serviceHours: "",
    newHonor: { title: "", detail: "", date: "" },
  };
}

function parseGitHubRepoInput(raw: string): { owner: string; repo: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git|\/|$|\?)/i,
  );
  if (urlMatch) return { owner: urlMatch[1], repo: urlMatch[2] };
  const slugMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (slugMatch) return { owner: slugMatch[1], repo: slugMatch[2] };
  return null;
}

function formatRepoTitle(name: string): string {
  return name
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) =>
      /^(ai|api|cli|sql|pty|a4a|cv|iot|ui)$/i.test(w)
        ? w.toUpperCase()
        : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join(" ");
}

export function ResumeUpdateClient() {
  const [authCredential, setAuthCredential] = useState<{
    secret?: string;
    token?: string;
  }>({});
  const [secretInput, setSecretInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [autoUnlocking, setAutoUnlocking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [githubConfigured, setGithubConfigured] = useState(true);
  const [githubCanPush, setGithubCanPush] = useState(true);
  const [repoInfo, setRepoInfo] = useState({
    repo: "Astral-mk4u48/pavan-sankiliraj-cv",
    branch: "main",
  });

  const [baseResume, setBaseResume] = useState<ResumeData | null>(null);
  const [fullResume, setFullResume] = useState<ResumeData | null>(null);
  const [quick, setQuick] = useState<QuickCheckinInput>(() => makeEmptyQuick());
  const [quickExpBullets, setQuickExpBullets] = useState("");
  const [quickProjBullets, setQuickProjBullets] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<PendingPhoto | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [openCards, setOpenCards] = useState<Record<string, boolean>>({
    projects: true,
  });
  const [mode, setMode] = useState<"quick" | "full">("quick");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [commitMessage, setCommitMessage] = useState("");

  // GitHub auto-fill state
  const [ghRepoInput, setGhRepoInput] = useState("");
  const [ghLoading, setGhLoading] = useState(false);
  const [ghStatus, setGhStatus] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<SaveResult | null>(null);

  const magicAttemptedRef = useRef(false);

  const runVerify = async (creds: { secret?: string; token?: string }, isMagic = false) => {
    if (isMagic) setAutoUnlocking(true);
    else setVerifying(true);
    setAuthError(null);

    try {
      const res = await fetch("/api/resume/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", ...creds }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        resume?: ResumeData;
        githubConfigured?: boolean;
        githubCanPush?: boolean;
        repo?: string;
        branch?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.resume) {
        setAuthError(
          data.error ||
            (isMagic
              ? "Magic link is invalid or expired. Enter your passphrase below."
              : "Invalid admin passphrase."),
        );
        return;
      }

      setAuthCredential(creds);
      setBaseResume(data.resume);
      setFullResume(structuredClone(data.resume));
      setQuick(makeEmptyQuick(data.resume));
      setGithubConfigured(Boolean(data.githubConfigured));
      setGithubCanPush(Boolean(data.githubCanPush));
      setRepoInfo({
        repo: data.repo || "Astral-mk4u48/pavan-sankiliraj-cv",
        branch: data.branch || "main",
      });
      setUnlocked(true);

      if (isMagic) {
        // Strip token from URL bar after successful verification
        window.history.replaceState({}, "", window.location.pathname);
      }
    } catch {
      setAuthError("Could not reach /api/resume/update.");
    } finally {
      setAutoUnlocking(false);
      setVerifying(false);
    }
  };

  // Auto-unlock via 1-click email magic link (?token=...)
  useEffect(() => {
    if (magicAttemptedRef.current) return;
    magicAttemptedRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token")?.trim();
    if (!token) return;
    const timer = window.setTimeout(() => {
      void runVerify({ token }, true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const mergedQuickInput = useMemo<QuickCheckinInput>(() => {
    const expBullets = quickExpBullets
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const projBullets = quickProjBullets
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      ...quick,
      profile: {
        ...quick.profile,
        ...(pendingPhoto ? { showPhoto: true } : {}),
      },
      newExperience: {
        ...quick.newExperience,
        bullets: expBullets,
      },
      newProject: {
        ...quick.newProject,
        bullets: projBullets,
      },
    };
  }, [pendingPhoto, quick, quickExpBullets, quickProjBullets]);

  const previewData = useMemo<ResumeData | null>(() => {
    if (!baseResume || !fullResume) return null;
    if (mode === "full") {
      if (!pendingPhoto) return fullResume;
      const clone = structuredClone(fullResume);
      clone.header.showPhoto = true;
      return clone;
    }
    return applyQuickCheckin(baseResume, mergedQuickInput);
  }, [baseResume, fullResume, mergedQuickInput, mode, pendingPhoto]);

  const sectionModified = useMemo(() => {
    if (!baseResume) return {} as Record<string, boolean>;
    const p = quick.profile;
    return {
      profile: Boolean(
        pendingPhoto ||
          (p?.tagline ?? "") !== baseResume.header.tagline ||
          (p?.location ?? "") !== baseResume.header.location ||
          (p?.website ?? "") !== baseResume.header.website ||
          (p?.github ?? "") !== baseResume.header.github ||
          (p?.linkedin ?? "") !== baseResume.header.linkedin ||
          Boolean(p?.showPhoto) !== baseResume.header.showPhoto ||
          Boolean(p?.hidePhotoOnPrint) !== baseResume.header.hidePhotoOnPrint,
      ),
      education: Boolean(
        quick.education?.coursework?.trim() || quick.education?.notes?.trim(),
      ),
      experience: Boolean(
        quick.newExperience?.role?.trim() ||
          quick.newExperience?.organization?.trim(),
      ),
      projects: Boolean(quick.newProject?.title?.trim()),
      skills: Boolean(quick.newSkill?.name?.trim()),
      honors: Boolean(
        quick.newHonor?.title?.trim() ||
          quick.serviceHours?.trim() ||
          quick.taekwondoBelt?.trim(),
      ),
    };
  }, [baseResume, pendingPhoto, quick]);

  const hasAnyQuickChange = Object.values(sectionModified).some(Boolean);

  const toggleCard = (id: string) => {
    setOpenCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePhotoFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME.includes(file.type)) {
      setPhotoError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Image must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const base64 = dataUrl.split(",")[1] ?? "";
      if (!base64) {
        setPhotoError("Could not read image data.");
        return;
      }
      setPendingPhoto({
        mimeType: file.type,
        base64,
        dataUrl,
        fileName: file.name,
      });
      setQuick((q) => ({ ...q, profile: { ...q.profile, showPhoto: true } }));
      if (fullResume) {
        const clone = structuredClone(fullResume);
        clone.header.showPhoto = true;
        setFullResume(clone);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGitHubAutoFill = async () => {
    const parsed = parseGitHubRepoInput(ghRepoInput);
    if (!parsed) {
      setGhStatus("Paste a valid GitHub repo URL or owner/repo.");
      return;
    }
    setGhLoading(true);
    setGhStatus(null);

    try {
      const res = await fetch(
        `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      );
      if (!res.ok) {
        setGhStatus(`GitHub returned HTTP ${res.status}. Is the repo public?`);
        return;
      }
      const data = (await res.json()) as {
        name: string;
        description: string | null;
        html_url: string;
        homepage: string | null;
        language: string | null;
        topics?: string[];
      };
      const stackParts = Array.from(
        new Set([
          ...(data.language ? [data.language] : []),
          ...(data.topics ?? [])
            .filter((t) => t !== "portfolio-featured")
            .slice(0, 5),
        ]),
      );
      const liveUrl =
        data.homepage && /^https?:\/\//i.test(data.homepage)
          ? data.homepage
          : "";

      setQuick((q) => ({
        ...q,
        newProject: {
          ...q.newProject,
          title: formatRepoTitle(data.name),
          stack: stackParts.join(", "),
          linkLabel: liveUrl ? "Live" : "GitHub",
          linkUrl: liveUrl || data.html_url,
        },
      }));
      if (data.description) {
        setQuickProjBullets(data.description);
      }
      setGhStatus(`Auto-filled from ${parsed.owner}/${parsed.repo}`);
    } catch {
      setGhStatus("Could not reach GitHub API.");
    } finally {
      setGhLoading(false);
    }
  };

  const applyPreset = (preset: ProjectPreset) => {
    setQuick((q) => ({
      ...q,
      newProject: {
        ...q.newProject,
        stack: preset.stack,
        linkLabel: preset.linkLabel,
      },
    }));
    setQuickProjBullets(preset.bullets);
  };

  const handlePublish = async () => {
    if (!baseResume || !fullResume || saving) return;
    if (mode === "quick" && !hasAnyQuickChange) {
      setSaveResult({
        ok: false,
        error: "Update at least one section or upload a photo before publishing.",
      });
      return;
    }

    setSaving(true);
    setSaveResult(null);

    try {
      const res = await fetch("/api/resume/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          ...authCredential,
          mode,
          ...(mode === "quick"
            ? { quickCheckin: mergedQuickInput }
            : { resume: fullResume }),
          ...(pendingPhoto
            ? {
                photoUpload: {
                  mimeType: pendingPhoto.mimeType,
                  base64: pendingPhoto.base64,
                },
              }
            : {}),
          commitMessage,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        resume?: ResumeData;
        commitSha?: string | null;
        commitUrl?: string | null;
        photoCommitted?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.resume) {
        setSaveResult({
          ok: false,
          error: data.error || "Failed to commit resume update.",
        });
        return;
      }

      setBaseResume(data.resume);
      setFullResume(structuredClone(data.resume));
      setQuick(makeEmptyQuick(data.resume));
      setQuickExpBullets("");
      setQuickProjBullets("");
      setPendingPhoto(null);
      setCommitMessage("");
      setSaveResult({
        ok: true,
        commitSha: data.commitSha,
        commitUrl: data.commitUrl,
        photoCommitted: data.photoCommitted,
      });
    } catch {
      setSaveResult({
        ok: false,
        error: "Network error while committing to GitHub.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!unlocked) {
    return (
      <div
        className="flex min-h-[100svh] items-center justify-center bg-[#E6E5E0] p-4 text-[#111214]"
        style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
      >
        <div className="w-full max-w-sm border border-[#CFCBC2] border-t-[3px] border-t-[#D92338] bg-[#FFFFFF] p-7">
          <p
            className="text-[11px] font-semibold uppercase tracking-wider text-[#B81B2D]"
            style={{ fontFamily: "var(--font-jetbrains), monospace" }}
          >
            pavan-sankiliraj.cv
          </p>
          <h1
            className="mt-1 text-xl font-extrabold text-[#111214]"
            style={{ fontFamily: "var(--font-syne), sans-serif" }}
          >
            Resume Updater
          </h1>
          <p className="mt-1.5 text-sm text-[#52545C]">
            {autoUnlocking
              ? "Verifying your 1-click magic link..."
              : "Open your weekly email magic link or enter your admin passphrase."}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runVerify({ secret: secretInput }, false);
            }}
            className="mt-5 space-y-3"
          >
            <div>
              <label
                htmlFor="resume-admin-secret"
                className="block text-[11px] font-medium uppercase tracking-wide text-[#52545C]"
                style={{ fontFamily: "var(--font-jetbrains), monospace" }}
              >
                Admin Passphrase
              </label>
              <input
                id="resume-admin-secret"
                type="password"
                required
                disabled={autoUnlocking}
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                placeholder="RESUME_ADMIN_SECRET"
                className="mt-1 w-full border border-[#CFCBC2] bg-[#F5F3EE] px-3 py-2 text-sm text-[#111214] focus:border-[#111214] focus:outline-none"
              />
            </div>

            {authError ? (
              <p className="border border-[#D92338] bg-[#EFECE6] px-3 py-2 text-xs text-[#B81B2D]">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={verifying || autoUnlocking}
              className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center bg-[#D92338] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#B81B2D] disabled:opacity-60"
            >
              {autoUnlocking
                ? "Unlocking..."
                : verifying
                  ? "Verifying..."
                  : "Unlock Editor"}
            </button>
          </form>

          <div className="mt-5 border-t border-[#CFCBC2] pt-4 text-xs text-[#52545C]">
            <Link href="/resume" className="hover:text-[#111214] hover:underline">
              &larr; View public resume
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-[100svh] bg-[#E6E5E0] text-[#111214]"
      style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
    >
      {/* Top admin bar */}
      <header className="sticky top-0 z-20 border-b border-[#CFCBC2] bg-[#EFECE6]">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/resume"
              className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#111214] hover:border-[#111214]"
            >
              &larr; /resume
            </Link>
            <div>
              <h1
                className="text-sm font-extrabold text-[#111214]"
                style={{ fontFamily: "var(--font-syne), sans-serif" }}
              >
                Resume Updater
              </h1>
              <p
                className="text-[10px] text-[#52545C]"
                style={{ fontFamily: "var(--font-jetbrains), monospace" }}
              >
                {repoInfo.repo} ({repoInfo.branch})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex border border-[#CFCBC2] bg-[#FFFFFF] p-0.5 text-xs lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePane("edit")}
                className={`cursor-pointer px-2.5 py-1 font-medium ${
                  mobilePane === "edit"
                    ? "bg-[#111214] text-white"
                    : "text-[#52545C]"
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setMobilePane("preview")}
                className={`cursor-pointer px-2.5 py-1 font-medium ${
                  mobilePane === "preview"
                    ? "bg-[#111214] text-white"
                    : "text-[#52545C]"
                }`}
              >
                Preview
              </button>
            </div>

            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap bg-[#D92338] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B81B2D] disabled:opacity-60"
            >
              {saving ? "Publishing..." : "Publish to main"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1620px] gap-6 p-4 lg:grid-cols-12 lg:p-6">
        {/* Left Editor Column */}
        <div
          className={`space-y-4 lg:col-span-5 ${
            mobilePane === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {!githubConfigured || !githubCanPush ? (
            <div className="border border-[#D92338] bg-[#EFECE6] px-4 py-3 text-xs text-[#111214]">
              <strong className="text-[#B81B2D]">
                {!githubConfigured
                  ? "GITHUB_TOKEN is missing."
                  : "GITHUB_TOKEN lacks write access."}
              </strong>{" "}
              To publish updates directly from this page, ensure{" "}
              <code>GITHUB_TOKEN</code> in Vercel has{" "}
              <code>contents: write</code> permission on{" "}
              <code>{repoInfo.repo}</code>.
            </div>
          ) : null}

          {saveResult ? (
            <div
              className={`border px-4 py-3 text-xs ${
                saveResult.ok
                  ? "border-[#111214] bg-[#FFFFFF] text-[#111214]"
                  : "border-[#D92338] bg-[#EFECE6] text-[#B81B2D]"
              }`}
            >
              {saveResult.ok ? (
                <div className="space-y-1">
                  <p className="font-semibold">
                    Committed to {repoInfo.branch}
                    {saveResult.photoCommitted ? " (with new profile photo)" : ""}
                    . Vercel will rebuild{" "}
                    <Link href="/resume" className="text-[#D92338] underline">
                      /resume
                    </Link>{" "}
                    in ~30 seconds.
                  </p>
                  {saveResult.commitUrl ? (
                    <a
                      href={saveResult.commitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono underline"
                    >
                      Commit {saveResult.commitSha?.slice(0, 7)}
                    </a>
                  ) : null}
                </div>
              ) : (
                <p>{saveResult.error}</p>
              )}
            </div>
          ) : null}

          {/* Mode Tabs */}
          <div className="inline-flex w-full border border-[#CFCBC2] bg-[#EFECE6] p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("quick")}
              className={`flex-1 cursor-pointer py-2 font-semibold transition-colors ${
                mode === "quick"
                  ? "bg-[#111214] text-white"
                  : "text-[#52545C] hover:text-[#111214]"
              }`}
            >
              Quick Weekly Check-In
            </button>
            <button
              type="button"
              onClick={() => setMode("full")}
              className={`flex-1 cursor-pointer py-2 font-semibold transition-colors ${
                mode === "full"
                  ? "bg-[#111214] text-white"
                  : "text-[#52545C] hover:text-[#111214]"
              }`}
            >
              Full Editor
            </button>
          </div>

          {mode === "quick" ? (
            <div className="space-y-2.5">
              {/* 1. Profile & Photo */}
              <CollapsibleCard
                id="profile"
                title="Want to update Profile & Photo?"
                subtitle="Bio/tagline, location, links, or new headshot"
                isOpen={Boolean(openCards.profile)}
                modified={Boolean(sectionModified.profile)}
                onToggle={toggleCard}
              >
                <div className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="Short tagline / bio line (optional)"
                    value={quick.profile?.tagline ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        profile: { ...q.profile, tagline: e.target.value },
                      }))
                    }
                    className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Location"
                      value={quick.profile?.location ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          profile: { ...q.profile, location: e.target.value },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="LinkedIn URL (optional)"
                      value={quick.profile?.linkedin ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          profile: { ...q.profile, linkedin: e.target.value },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Website"
                      value={quick.profile?.website ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          profile: { ...q.profile, website: e.target.value },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="GitHub"
                      value={quick.profile?.github ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          profile: { ...q.profile, github: e.target.value },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                  </div>

                  {/* Profile photo upload */}
                  <div className="border-t border-[#CFCBC2] pt-2.5">
                    <label className="block text-[11px] font-semibold text-[#111214]">
                      Upload / Replace Profile Picture (JPG, PNG, WebP · max 2 MB)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoFile}
                      className="mt-1.5 block w-full text-xs text-[#52545C] file:mr-3 file:cursor-pointer file:border file:border-[#111214] file:bg-[#FFFFFF] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#111214]"
                    />
                    {pendingPhoto ? (
                      <p className="mt-1 text-[11px] text-[#52545C]">
                        Ready to commit: {pendingPhoto.fileName}
                      </p>
                    ) : null}
                    {photoError ? (
                      <p className="mt-1 text-[11px] text-[#B81B2D]">{photoError}</p>
                    ) : null}

                    <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-[#111214]">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(quick.profile?.showPhoto)}
                          onChange={(e) =>
                            setQuick((q) => ({
                              ...q,
                              profile: {
                                ...q.profile,
                                showPhoto: e.target.checked,
                              },
                            }))
                          }
                        />
                        Show photo on /resume
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(quick.profile?.hidePhotoOnPrint)}
                          onChange={(e) =>
                            setQuick((q) => ({
                              ...q,
                              profile: {
                                ...q.profile,
                                hidePhotoOnPrint: e.target.checked,
                              },
                            }))
                          }
                        />
                        Hide photo when printing
                      </label>
                    </div>
                  </div>
                </div>
              </CollapsibleCard>

              {/* 2. Education & Test Scores */}
              <CollapsibleCard
                id="education"
                title="Want to update Education & Test Scores?"
                subtitle="Coursework, GPA, or SAT/AP scores"
                isOpen={Boolean(openCards.education)}
                modified={Boolean(sectionModified.education)}
                onToggle={toggleCard}
              >
                <div className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="Add relevant coursework (e.g. AP Computer Science A)"
                    value={quick.education?.coursework ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        education: { ...q.education, coursework: e.target.value },
                      }))
                    }
                    className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Add GPA, SAT/AP score, or academic note"
                    value={quick.education?.notes ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        education: { ...q.education, notes: e.target.value },
                      }))
                    }
                    className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                  />
                </div>
              </CollapsibleCard>

              {/* 3. Experience & Leadership */}
              <CollapsibleCard
                id="experience"
                title="Want to add Experience & Leadership?"
                subtitle="New roles, clubs, dates, and bullets"
                isOpen={Boolean(openCards.experience)}
                modified={Boolean(sectionModified.experience)}
                onToggle={toggleCard}
              >
                <div className="space-y-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Role title"
                      value={quick.newExperience?.role ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          newExperience: {
                            ...q.newExperience,
                            role: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Organization / club"
                      value={quick.newExperience?.organization ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          newExperience: {
                            ...q.newExperience,
                            organization: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Dates (e.g. Jan 2027 – Present)"
                      value={quick.newExperience?.dates ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          newExperience: {
                            ...q.newExperience,
                            dates: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Location"
                      value={quick.newExperience?.location ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          newExperience: {
                            ...q.newExperience,
                            location: e.target.value,
                          },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Action-verb bullets (one per line)"
                    value={quickExpBullets}
                    onChange={(e) => setQuickExpBullets(e.target.value)}
                    className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-xs"
                  />
                </div>
              </CollapsibleCard>

              {/* 4. Projects & Links (with Presets + GitHub Auto-Fill) */}
              <CollapsibleCard
                id="projects"
                title="Want to add Projects & Links?"
                subtitle="Presets + GitHub Repo URL auto-fill"
                isOpen={Boolean(openCards.projects)}
                modified={Boolean(sectionModified.projects)}
                onToggle={toggleCard}
              >
                <div className="space-y-3">
                  {/* One-click presets */}
                  <div>
                    <p
                      className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#52545C]"
                      style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                    >
                      Quick Presets
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {PROJECT_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          className="cursor-pointer border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-left text-[11px] font-medium text-[#111214] transition-colors hover:border-[#D92338] hover:text-[#B81B2D]"
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* GitHub Repo URL -> Auto-Fill */}
                  <div className="border-t border-[#CFCBC2] pt-2.5">
                    <label
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#52545C]"
                      style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                    >
                      Paste GitHub Repo URL &rarr; Auto-Fill
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://github.com/owner/repo"
                        value={ghRepoInput}
                        onChange={(e) => setGhRepoInput(e.target.value)}
                        className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={ghLoading}
                        onClick={handleGitHubAutoFill}
                        className="shrink-0 cursor-pointer border border-[#111214] bg-[#111214] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#D92338] hover:border-[#D92338] disabled:opacity-60"
                      >
                        {ghLoading ? "Fetching..." : "Auto-Fill"}
                      </button>
                    </div>
                    {ghStatus ? (
                      <p className="mt-1 text-[11px] text-[#52545C]">{ghStatus}</p>
                    ) : null}
                  </div>

                  {/* Project fields */}
                  <div className="space-y-2 border-t border-[#CFCBC2] pt-2.5">
                    <input
                      type="text"
                      placeholder="Project title"
                      value={quick.newProject?.title ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          newProject: { ...q.newProject, title: e.target.value },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Tech stack / sensors / methods"
                      value={quick.newProject?.stack ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          newProject: { ...q.newProject, stack: e.target.value },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Link label (Live / GitHub)"
                        value={quick.newProject?.linkLabel ?? ""}
                        onChange={(e) =>
                          setQuick((q) => ({
                            ...q,
                            newProject: {
                              ...q.newProject,
                              linkLabel: e.target.value,
                            },
                          }))
                        }
                        className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                      />
                      <input
                        type="url"
                        placeholder="https://..."
                        value={quick.newProject?.linkUrl ?? ""}
                        onChange={(e) =>
                          setQuick((q) => ({
                            ...q,
                            newProject: {
                              ...q.newProject,
                              linkUrl: e.target.value,
                            },
                          }))
                        }
                        className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Impact bullets (one per line)"
                      value={quickProjBullets}
                      onChange={(e) => setQuickProjBullets(e.target.value)}
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </CollapsibleCard>

              {/* 5. Skills */}
              <CollapsibleCard
                id="skills"
                title="Want to add Skills?"
                subtitle="Languages, frameworks, or hardware/tools"
                isOpen={Boolean(openCards.skills)}
                modified={Boolean(sectionModified.skills)}
                onToggle={toggleCard}
              >
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={quick.newSkill?.category ?? "frameworksAndTools"}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        newSkill: {
                          ...q.newSkill,
                          category: e.target.value as SkillCategory,
                        },
                      }))
                    }
                    className="border border-[#CFCBC2] bg-[#FFFFFF] px-2 py-1.5 text-xs"
                  >
                    <option value="languages">Languages</option>
                    <option value="frameworksAndTools">Frameworks &amp; Tools</option>
                    <option value="hardwareAndSystems">Hardware &amp; Systems</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Skill(s), comma-separated"
                    value={quick.newSkill?.name ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        newSkill: { ...q.newSkill, name: e.target.value },
                      }))
                    }
                    className="col-span-2 w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                  />
                </div>
              </CollapsibleCard>

              {/* 6. Honors, Awards & Milestones */}
              <CollapsibleCard
                id="honors"
                title="Want to update Honors, Awards & Milestones?"
                subtitle="Hackathons, science fairs, service hours, Taekwondo belt"
                isOpen={Boolean(openCards.honors)}
                modified={Boolean(sectionModified.honors)}
                onToggle={toggleCard}
              >
                <div className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-medium text-[#52545C]">
                        Update Taekwondo Belt
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Red Belt"
                        value={quick.taekwondoBelt ?? ""}
                        onChange={(e) =>
                          setQuick((q) => ({ ...q, taekwondoBelt: e.target.value }))
                        }
                        className="mt-1 w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#52545C]">
                        Update Service Hours
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 275+"
                        value={quick.serviceHours ?? ""}
                        onChange={(e) =>
                          setQuick((q) => ({ ...q, serviceHours: e.target.value }))
                        }
                        className="mt-1 w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2 border-t border-[#CFCBC2] pt-2.5">
                    <p className="text-[11px] font-medium text-[#52545C]">
                      Add New Honor / Award / Competition
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Title"
                        value={quick.newHonor?.title ?? ""}
                        onChange={(e) =>
                          setQuick((q) => ({
                            ...q,
                            newHonor: { ...q.newHonor, title: e.target.value },
                          }))
                        }
                        className="col-span-2 w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Date"
                        value={quick.newHonor?.date ?? ""}
                        onChange={(e) =>
                          setQuick((q) => ({
                            ...q,
                            newHonor: { ...q.newHonor, date: e.target.value },
                          }))
                        }
                        className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Placement or short detail"
                      value={quick.newHonor?.detail ?? ""}
                      onChange={(e) =>
                        setQuick((q) => ({
                          ...q,
                          newHonor: { ...q.newHonor, detail: e.target.value },
                        }))
                      }
                      className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </CollapsibleCard>

              <div className="border border-[#CFCBC2] bg-[#EFECE6] p-3.5">
                <label className="block text-[11px] font-medium text-[#52545C]">
                  Commit Message (optional)
                </label>
                <input
                  type="text"
                  placeholder="chore(resume): weekly check-in update"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  className="mt-1 w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          ) : fullResume ? (
            <FullResumeEditor
              data={fullResume}
              onChange={setFullResume}
              commitMessage={commitMessage}
              onCommitMessageChange={setCommitMessage}
              onPhotoFile={handlePhotoFile}
              pendingPhoto={pendingPhoto}
              photoError={photoError}
            />
          ) : null}
        </div>

        {/* Right Live Preview Column */}
        <div
          className={`lg:col-span-7 ${
            mobilePane === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="sticky top-20 overflow-auto border border-[#CFCBC2] bg-[#DAD8D0] p-3 sm:p-5">
            {previewData ? (
              <ResumeSheet
                data={previewData}
                photoOverrideUrl={pendingPhoto?.dataUrl}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function CollapsibleCard({
  id,
  title,
  subtitle,
  isOpen,
  modified,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  isOpen: boolean;
  modified: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`border bg-[#EFECE6] ${
        modified ? "border-[#D92338]" : "border-[#CFCBC2]"
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => onToggle(id)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F5F3EE]"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#111214]">{title}</span>
            {modified ? (
              <span
                className="bg-[#D92338] px-1.5 py-0.5 text-[10px] font-semibold text-white"
                style={{ fontFamily: "var(--font-jetbrains), monospace" }}
              >
                MODIFIED
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-[11px] text-[#52545C]">{subtitle}</p>
        </div>
        <span
          className="shrink-0 text-xs text-[#52545C]"
          style={{ fontFamily: "var(--font-jetbrains), monospace" }}
        >
          {isOpen ? "−" : "+"}
        </span>
      </button>
      {isOpen ? (
        <div className="border-t border-[#CFCBC2] bg-[#F5F3EE] p-4">
          {children}
        </div>
      ) : null}
    </div>
  );
}

interface FullResumeEditorProps {
  data: ResumeData;
  onChange: (next: ResumeData) => void;
  commitMessage: string;
  onCommitMessageChange: (msg: string) => void;
  onPhotoFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  pendingPhoto: PendingPhoto | null;
  photoError: string | null;
}

function FullResumeEditor({
  data,
  onChange,
  commitMessage,
  onCommitMessageChange,
  onPhotoFile,
  pendingPhoto,
  photoError,
}: FullResumeEditorProps) {
  const update = (fn: (draft: ResumeData) => void) => {
    const draft = structuredClone(data);
    fn(draft);
    onChange(draft);
  };

  return (
    <div className="space-y-4">
      <section className="space-y-2 border border-[#CFCBC2] bg-[#EFECE6] p-4">
        <h2
          className="text-[11px] font-semibold uppercase tracking-wide text-[#B81B2D]"
          style={{ fontFamily: "var(--font-jetbrains), monospace" }}
        >
          Header &amp; Photo
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            type="text"
            value={data.header.name}
            onChange={(e) => update((d) => { d.header.name = e.target.value; })}
            placeholder="Name"
            className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.location}
            onChange={(e) => update((d) => { d.header.location = e.target.value; })}
            placeholder="Location"
            className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.tagline}
            onChange={(e) => update((d) => { d.header.tagline = e.target.value; })}
            placeholder="Tagline (optional)"
            className="sm:col-span-2 border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
          />
          <input
            type="email"
            value={data.header.email}
            onChange={(e) => update((d) => { d.header.email = e.target.value; })}
            placeholder="Email"
            className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.website}
            onChange={(e) => update((d) => { d.header.website = e.target.value; })}
            placeholder="Website label"
            className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.github}
            onChange={(e) => update((d) => { d.header.github = e.target.value; })}
            placeholder="GitHub label"
            className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.linkedin}
            onChange={(e) => update((d) => { d.header.linkedin = e.target.value; })}
            placeholder="LinkedIn URL (optional)"
            className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
          />
        </div>

        <div className="border-t border-[#CFCBC2] pt-2.5">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPhotoFile}
            className="block w-full text-xs text-[#52545C] file:mr-3 file:cursor-pointer file:border file:border-[#111214] file:bg-[#FFFFFF] file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#111214]"
          />
          {pendingPhoto ? (
            <p className="mt-1 text-[11px] text-[#52545C]">
              Queued: {pendingPhoto.fileName}
            </p>
          ) : null}
          {photoError ? (
            <p className="mt-1 text-[11px] text-[#B81B2D]">{photoError}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#111214]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={data.header.showPhoto}
                onChange={(e) => update((d) => { d.header.showPhoto = e.target.checked; })}
              />
              Show photo on /resume
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={data.header.hidePhotoOnPrint}
                onChange={(e) =>
                  update((d) => { d.header.hidePhotoOnPrint = e.target.checked; })
                }
              />
              Hide photo when printing
            </label>
          </div>
        </div>
      </section>

      <section className="space-y-3 border border-[#CFCBC2] bg-[#EFECE6] p-4">
        <h2
          className="text-[11px] font-semibold uppercase tracking-wide text-[#B81B2D]"
          style={{ fontFamily: "var(--font-jetbrains), monospace" }}
        >
          Education
        </h2>
        {data.education.map((edu, idx) => (
          <div key={idx} className="space-y-2 border-t border-[#CFCBC2] pt-2 first:border-t-0 first:pt-0">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={edu.school}
                onChange={(e) => update((d) => { d.education[idx].school = e.target.value; })}
                placeholder="School"
                className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
              />
              <input
                type="text"
                value={edu.graduation}
                onChange={(e) => update((d) => { d.education[idx].graduation = e.target.value; })}
                placeholder="Graduation"
                className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
              />
            </div>
            <input
              type="text"
              value={edu.degree}
              onChange={(e) => update((d) => { d.education[idx].degree = e.target.value; })}
              placeholder="Degree / focus"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
            />
            <input
              type="text"
              value={edu.coursework}
              onChange={(e) => update((d) => { d.education[idx].coursework = e.target.value; })}
              placeholder="Relevant coursework"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
            />
            <input
              type="text"
              value={edu.notes}
              onChange={(e) => update((d) => { d.education[idx].notes = e.target.value; })}
              placeholder="GPA / SAT / AP / honors"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-sm"
            />
          </div>
        ))}
      </section>

      <section className="space-y-3 border border-[#CFCBC2] bg-[#EFECE6] p-4">
        <div className="flex items-center justify-between">
          <h2
            className="text-[11px] font-semibold uppercase tracking-wide text-[#B81B2D]"
            style={{ fontFamily: "var(--font-jetbrains), monospace" }}
          >
            Experience ({data.experience.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              update((d) => {
                d.experience.push({
                  role: "",
                  organization: "",
                  dates: "Present",
                  location: d.header.location,
                  bullets: [""],
                });
              })
            }
            className="cursor-pointer border border-[#CFCBC2] bg-[#FFFFFF] px-2 py-1 text-xs font-medium hover:border-[#111214]"
          >
            + Add
          </button>
        </div>
        {data.experience.map((exp, idx) => (
          <div key={idx} className="space-y-2 border border-[#CFCBC2] bg-[#F5F3EE] p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={exp.role}
                onChange={(e) => update((d) => { d.experience[idx].role = e.target.value; })}
                placeholder="Role"
                className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-sm"
              />
              <input
                type="text"
                value={exp.dates}
                onChange={(e) => update((d) => { d.experience[idx].dates = e.target.value; })}
                placeholder="Dates"
                className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-sm"
              />
            </div>
            <input
              type="text"
              value={exp.organization}
              onChange={(e) => update((d) => { d.experience[idx].organization = e.target.value; })}
              placeholder="Organization"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-sm"
            />
            <textarea
              rows={2}
              value={exp.bullets.join("\n")}
              onChange={(e) =>
                update((d) => {
                  d.experience[idx].bullets = e.target.value.split("\n");
                })
              }
              placeholder="One bullet per line"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => update((d) => { d.experience.splice(idx, 1); })}
              className="cursor-pointer text-xs text-[#B81B2D] hover:underline"
            >
              Delete role
            </button>
          </div>
        ))}
      </section>

      <section className="space-y-3 border border-[#CFCBC2] bg-[#EFECE6] p-4">
        <div className="flex items-center justify-between">
          <h2
            className="text-[11px] font-semibold uppercase tracking-wide text-[#B81B2D]"
            style={{ fontFamily: "var(--font-jetbrains), monospace" }}
          >
            Projects ({data.projects.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              update((d) => {
                d.projects.push({
                  title: "",
                  stack: "",
                  linkLabel: "Live",
                  linkUrl: "",
                  bullets: [""],
                });
              })
            }
            className="cursor-pointer border border-[#CFCBC2] bg-[#FFFFFF] px-2 py-1 text-xs font-medium hover:border-[#111214]"
          >
            + Add
          </button>
        </div>
        {data.projects.map((proj, idx) => (
          <div key={idx} className="space-y-2 border border-[#CFCBC2] bg-[#F5F3EE] p-3">
            <input
              type="text"
              value={proj.title}
              onChange={(e) => update((d) => { d.projects[idx].title = e.target.value; })}
              placeholder="Project title"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-sm"
            />
            <input
              type="text"
              value={proj.stack}
              onChange={(e) => update((d) => { d.projects[idx].stack = e.target.value; })}
              placeholder="Tech stack"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={proj.linkLabel}
                onChange={(e) => update((d) => { d.projects[idx].linkLabel = e.target.value; })}
                placeholder="Link label"
                className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-xs"
              />
              <input
                type="url"
                value={proj.linkUrl}
                onChange={(e) => update((d) => { d.projects[idx].linkUrl = e.target.value; })}
                placeholder="https://..."
                className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={proj.bullets.join("\n")}
              onChange={(e) =>
                update((d) => {
                  d.projects[idx].bullets = e.target.value.split("\n");
                })
              }
              placeholder="One bullet per line"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => update((d) => { d.projects.splice(idx, 1); })}
              className="cursor-pointer text-xs text-[#B81B2D] hover:underline"
            >
              Delete project
            </button>
          </div>
        ))}
      </section>

      <section className="space-y-2 border border-[#CFCBC2] bg-[#EFECE6] p-4">
        <h2
          className="text-[11px] font-semibold uppercase tracking-wide text-[#B81B2D]"
          style={{ fontFamily: "var(--font-jetbrains), monospace" }}
        >
          Skills (comma-separated)
        </h2>
        {(
          [
            ["languages", "Languages"],
            ["frameworksAndTools", "Frameworks & Tools"],
            ["hardwareAndSystems", "Hardware & Systems"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label className="block text-[11px] font-medium text-[#52545C]">
              {label}
            </label>
            <input
              type="text"
              value={data.skills[key].join(", ")}
              onChange={(e) =>
                update((d) => {
                  d.skills[key] = e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                })
              }
              className="mt-0.5 w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
            />
          </div>
        ))}
      </section>

      <section className="space-y-3 border border-[#CFCBC2] bg-[#EFECE6] p-4">
        <div className="flex items-center justify-between">
          <h2
            className="text-[11px] font-semibold uppercase tracking-wide text-[#B81B2D]"
            style={{ fontFamily: "var(--font-jetbrains), monospace" }}
          >
            Honors &amp; Activities ({data.honorsAndActivities.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              update((d) => {
                d.honorsAndActivities.push({
                  title: "",
                  detail: "",
                  date: "2026",
                });
              })
            }
            className="cursor-pointer border border-[#CFCBC2] bg-[#FFFFFF] px-2 py-1 text-xs font-medium hover:border-[#111214]"
          >
            + Add
          </button>
        </div>
        {data.honorsAndActivities.map((item, idx) => (
          <div key={idx} className="space-y-2 border border-[#CFCBC2] bg-[#F5F3EE] p-3">
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={item.title}
                onChange={(e) => update((d) => { d.honorsAndActivities[idx].title = e.target.value; })}
                placeholder="Title"
                className="col-span-2 border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-sm"
              />
              <input
                type="text"
                value={item.date}
                onChange={(e) => update((d) => { d.honorsAndActivities[idx].date = e.target.value; })}
                placeholder="Date"
                className="border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-sm"
              />
            </div>
            <input
              type="text"
              value={item.detail}
              onChange={(e) => update((d) => { d.honorsAndActivities[idx].detail = e.target.value; })}
              placeholder="Detail"
              className="w-full border border-[#CFCBC2] bg-[#FFFFFF] px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => update((d) => { d.honorsAndActivities.splice(idx, 1); })}
              className="cursor-pointer text-xs text-[#B81B2D] hover:underline"
            >
              Delete item
            </button>
          </div>
        ))}
      </section>

      <div className="border border-[#CFCBC2] bg-[#EFECE6] p-4">
        <label className="block text-[11px] font-medium text-[#52545C]">
          Commit Message (optional)
        </label>
        <input
          type="text"
          value={commitMessage}
          onChange={(e) => onCommitMessageChange(e.target.value)}
          placeholder="chore(resume): update resume.json"
          className="mt-1 w-full border border-[#CFCBC2] bg-[#FFFFFF] px-3 py-1.5 text-sm"
        />
      </div>
    </div>
  );
}
