"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  applyQuickCheckin,
  type QuickCheckinInput,
  type ResumeData,
  type SkillCategory,
} from "@/lib/resume";
import { ResumeSheet } from "@/components/resume/ResumeSheet";
import "@/styles/resume-print.css";

interface SaveResult {
  ok: boolean;
  commitSha?: string | null;
  commitUrl?: string | null;
  error?: string;
}

const EMPTY_QUICK: QuickCheckinInput = {
  newProject: { title: "", stack: "", linkLabel: "", linkUrl: "", bullet: "" },
  taekwondoBelt: "",
  serviceHours: "",
  newHonor: { title: "", detail: "", date: "" },
  newSkill: { category: "frameworksAndTools", name: "" },
  newExperience: {
    role: "",
    organization: "",
    dates: "",
    location: "Coppell, TX",
    bullet: "",
  },
  courseworkNote: "",
};

function hasQuickChanges(q: QuickCheckinInput): boolean {
  return Boolean(
    q.newProject?.title?.trim() ||
      q.taekwondoBelt?.trim() ||
      q.serviceHours?.trim() ||
      q.newHonor?.title?.trim() ||
      q.newSkill?.name?.trim() ||
      q.newExperience?.role?.trim() ||
      q.newExperience?.organization?.trim() ||
      q.courseworkNote?.trim(),
  );
}

export function ResumeUpdateClient() {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [githubConfigured, setGithubConfigured] = useState(true);
  const [repoInfo, setRepoInfo] = useState({ repo: "", branch: "main" });

  const [baseResume, setBaseResume] = useState<ResumeData | null>(null);
  const [fullResume, setFullResume] = useState<ResumeData | null>(null);
  const [quick, setQuick] = useState<QuickCheckinInput>(EMPTY_QUICK);
  const [mode, setMode] = useState<"quick" | "full">("quick");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [commitMessage, setCommitMessage] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<SaveResult | null>(null);

  const previewData = useMemo<ResumeData | null>(() => {
    if (!baseResume || !fullResume) return null;
    if (mode === "full") return fullResume;
    return applyQuickCheckin(baseResume, quick);
  }, [baseResume, fullResume, mode, quick]);

  const handleUnlock = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!secret.trim() || verifying) return;
    setVerifying(true);
    setAuthError(null);

    try {
      const res = await fetch("/api/resume/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", secret }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        resume?: ResumeData;
        githubConfigured?: boolean;
        repo?: string;
        branch?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.resume) {
        setAuthError(data.error || "Invalid admin passphrase.");
        return;
      }

      setBaseResume(data.resume);
      setFullResume(structuredClone(data.resume));
      setGithubConfigured(Boolean(data.githubConfigured));
      setRepoInfo({
        repo: data.repo || "Astral-mk4u48/pavan-sankiliraj-cv",
        branch: data.branch || "main",
      });
      setUnlocked(true);
    } catch {
      setAuthError("Could not reach /api/resume/update.");
    } finally {
      setVerifying(false);
    }
  };

  const handlePublish = async () => {
    if (!baseResume || !fullResume || saving) return;
    if (mode === "quick" && !hasQuickChanges(quick)) {
      setSaveResult({
        ok: false,
        error: "Fill in at least one quick check-in field before publishing.",
      });
      return;
    }

    setSaving(true);
    setSaveResult(null);

    try {
      const res = await fetch("/api/resume/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "quick"
            ? {
                action: "save",
                secret,
                mode: "quick",
                quickCheckin: quick,
                commitMessage,
              }
            : {
                action: "save",
                secret,
                mode: "full",
                resume: fullResume,
                commitMessage,
              },
        ),
      });

      const data = (await res.json()) as {
        ok: boolean;
        resume?: ResumeData;
        commitSha?: string | null;
        commitUrl?: string | null;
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
      setQuick(EMPTY_QUICK);
      setCommitMessage("");
      setSaveResult({
        ok: true,
        commitSha: data.commitSha,
        commitUrl: data.commitUrl,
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
        className="flex min-h-[100svh] items-center justify-center bg-neutral-100 p-4 text-neutral-900"
        style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
      >
        <div className="w-full max-w-sm rounded-lg border border-neutral-200 bg-white p-7 shadow-sm">
          <h1 className="text-lg font-semibold text-neutral-900">
            Resume Updater
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Enter your admin passphrase to unlock the weekly check-in editor.
          </p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="resume-admin-secret"
                className="block text-xs font-medium text-neutral-700"
              >
                Admin Secret
              </label>
              <input
                id="resume-admin-secret"
                type="password"
                required
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="RESUME_ADMIN_SECRET"
                className="mt-1 w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
              />
            </div>

            {authError ? (
              <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={verifying}
              className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center rounded bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:opacity-60"
            >
              {verifying ? "Verifying..." : "Unlock Editor"}
            </button>
          </form>

          <div className="mt-5 border-t border-neutral-200 pt-4 text-xs text-neutral-500">
            <Link href="/resume" className="hover:text-neutral-900 hover:underline">
              &larr; View public resume
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-[100svh] bg-neutral-100 text-neutral-900"
      style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
    >
      {/* Top admin bar */}
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/resume"
              className="rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
            >
              &larr; /resume
            </Link>
            <div>
              <h1 className="text-sm font-semibold text-neutral-900">
                Resume Weekly Updater
              </h1>
              <p className="text-[11px] text-neutral-500">
                Target: {repoInfo.repo} ({repoInfo.branch})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded border border-neutral-300 bg-neutral-50 p-0.5 text-xs lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePane("edit")}
                className={`cursor-pointer rounded px-2.5 py-1 font-medium ${
                  mobilePane === "edit"
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-600"
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setMobilePane("preview")}
                className={`cursor-pointer rounded px-2.5 py-1 font-medium ${
                  mobilePane === "preview"
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-600"
                }`}
              >
                Preview
              </button>
            </div>

            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap rounded bg-neutral-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-neutral-700 disabled:opacity-60"
            >
              {saving ? "Committing..." : "Publish to main"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] gap-6 p-4 lg:grid-cols-12 lg:p-6">
        {/* Left Editor Column */}
        <div
          className={`space-y-4 lg:col-span-5 ${
            mobilePane === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {!githubConfigured ? (
            <div className="rounded border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <strong>GITHUB_TOKEN is missing</strong> on this deployment. You
              can preview changes here, and add a token with{" "}
              <code>contents:write</code> to enable commits to <code>main</code>.
            </div>
          ) : null}

          {saveResult ? (
            <div
              className={`rounded border px-4 py-3 text-xs ${
                saveResult.ok
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-red-300 bg-red-50 text-red-800"
              }`}
            >
              {saveResult.ok ? (
                <div className="space-y-1">
                  <p className="font-semibold">
                    Committed to {repoInfo.branch}! Vercel will rebuild{" "}
                    <Link href="/resume" className="underline">
                      /resume
                    </Link>{" "}
                    in ~30 seconds.
                  </p>
                  {saveResult.commitUrl ? (
                    <a
                      href={saveResult.commitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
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
          <div className="inline-flex w-full rounded-md border border-neutral-300 bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("quick")}
              className={`flex-1 cursor-pointer rounded py-2 font-medium transition-colors ${
                mode === "quick"
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Quick Weekly Check-In
            </button>
            <button
              type="button"
              onClick={() => setMode("full")}
              className={`flex-1 cursor-pointer rounded py-2 font-medium transition-colors ${
                mode === "full"
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Full Editor
            </button>
          </div>

          {mode === "quick" ? (
            <div className="space-y-4 rounded-md border border-neutral-200 bg-white p-5">
              <p className="text-xs text-neutral-500">
                Every field is optional — fill in only what changed this week.
              </p>

              {/* New Project */}
              <fieldset className="space-y-2 border-t border-neutral-200 pt-3">
                <legend className="text-xs font-semibold text-neutral-900">
                  Add New Project
                </legend>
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
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  placeholder="Tech stack (e.g. Next.js, Python, Docker)"
                  value={quick.newProject?.stack ?? ""}
                  onChange={(e) =>
                    setQuick((q) => ({
                      ...q,
                      newProject: { ...q.newProject, stack: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Link label (e.g. Live)"
                    value={quick.newProject?.linkLabel ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        newProject: { ...q.newProject, linkLabel: e.target.value },
                      }))
                    }
                    className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={quick.newProject?.linkUrl ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        newProject: { ...q.newProject, linkUrl: e.target.value },
                      }))
                    }
                    className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Concise impact bullet point"
                  value={quick.newProject?.bullet ?? ""}
                  onChange={(e) =>
                    setQuick((q) => ({
                      ...q,
                      newProject: { ...q.newProject, bullet: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
              </fieldset>

              {/* Taekwondo & Service Hours */}
              <div className="grid gap-3 border-t border-neutral-200 pt-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-neutral-900">
                    Update Taekwondo Belt
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Red Belt"
                    value={quick.taekwondoBelt ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({ ...q, taekwondoBelt: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-900">
                    Update Service Hours
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 275+"
                    value={quick.serviceHours ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({ ...q, serviceHours: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                </div>
              </div>

              {/* Award / Honor */}
              <fieldset className="space-y-2 border-t border-neutral-200 pt-3">
                <legend className="text-xs font-semibold text-neutral-900">
                  Add Award / Honor / Competition
                </legend>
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
                    className="col-span-2 w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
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
                    className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Short detail / placement"
                  value={quick.newHonor?.detail ?? ""}
                  onChange={(e) =>
                    setQuick((q) => ({
                      ...q,
                      newHonor: { ...q.newHonor, detail: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
              </fieldset>

              {/* New Skill */}
              <fieldset className="space-y-2 border-t border-neutral-200 pt-3">
                <legend className="text-xs font-semibold text-neutral-900">
                  Add Technical Skill(s)
                </legend>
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
                    className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="languages">Languages</option>
                    <option value="frameworksAndTools">Frameworks &amp; Tools</option>
                    <option value="hardwareAndSystems">Hardware &amp; Systems</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Skill name(s), comma-separated"
                    value={quick.newSkill?.name ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        newSkill: { ...q.newSkill, name: e.target.value },
                      }))
                    }
                    className="col-span-2 w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                </div>
              </fieldset>

              {/* New Experience Role */}
              <fieldset className="space-y-2 border-t border-neutral-200 pt-3">
                <legend className="text-xs font-semibold text-neutral-900">
                  Add Leadership / Experience Role
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Role title"
                    value={quick.newExperience?.role ?? ""}
                    onChange={(e) =>
                      setQuick((q) => ({
                        ...q,
                        newExperience: { ...q.newExperience, role: e.target.value },
                      }))
                    }
                    className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Organization"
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
                    className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Dates (e.g. Jan 2027 – Present)"
                  value={quick.newExperience?.dates ?? ""}
                  onChange={(e) =>
                    setQuick((q) => ({
                      ...q,
                      newExperience: { ...q.newExperience, dates: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Action-verb impact bullet"
                  value={quick.newExperience?.bullet ?? ""}
                  onChange={(e) =>
                    setQuick((q) => ({
                      ...q,
                      newExperience: { ...q.newExperience, bullet: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
              </fieldset>

              {/* Coursework */}
              <div className="border-t border-neutral-200 pt-3">
                <label className="block text-xs font-semibold text-neutral-900">
                  Add Relevant Coursework
                </label>
                <input
                  type="text"
                  placeholder="e.g. AP Computer Science Principles"
                  value={quick.courseworkNote ?? ""}
                  onChange={(e) =>
                    setQuick((q) => ({ ...q, courseworkNote: e.target.value }))
                  }
                  className="mt-1 w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
              </div>

              {/* Optional commit message */}
              <div className="border-t border-neutral-200 pt-3">
                <label className="block text-xs font-medium text-neutral-600">
                  Commit Message (optional)
                </label>
                <input
                  type="text"
                  placeholder="chore(resume): weekly check-in update"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  className="mt-1 w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          ) : fullResume ? (
            <FullResumeEditor
              data={fullResume}
              onChange={setFullResume}
              commitMessage={commitMessage}
              onCommitMessageChange={setCommitMessage}
            />
          ) : null}
        </div>

        {/* Right Live Preview Column */}
        <div
          className={`lg:col-span-7 ${
            mobilePane === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="sticky top-20 overflow-auto rounded-md border border-neutral-300 bg-neutral-200/70 p-3 sm:p-5">
            {previewData ? <ResumeSheet data={previewData} /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

interface FullResumeEditorProps {
  data: ResumeData;
  onChange: (next: ResumeData) => void;
  commitMessage: string;
  onCommitMessageChange: (msg: string) => void;
}

function FullResumeEditor({
  data,
  onChange,
  commitMessage,
  onCommitMessageChange,
}: FullResumeEditorProps) {
  const update = (fn: (draft: ResumeData) => void) => {
    const draft = structuredClone(data);
    fn(draft);
    onChange(draft);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <section className="space-y-2 rounded-md border border-neutral-200 bg-white p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Header
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            type="text"
            value={data.header.name}
            onChange={(e) => update((d) => { d.header.name = e.target.value; })}
            placeholder="Name"
            className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.location}
            onChange={(e) => update((d) => { d.header.location = e.target.value; })}
            placeholder="Location"
            className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
          />
          <input
            type="email"
            value={data.header.email}
            onChange={(e) => update((d) => { d.header.email = e.target.value; })}
            placeholder="Email"
            className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.website}
            onChange={(e) => update((d) => { d.header.website = e.target.value; })}
            placeholder="Website label"
            className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.github}
            onChange={(e) => update((d) => { d.header.github = e.target.value; })}
            placeholder="GitHub label"
            className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
          />
          <input
            type="text"
            value={data.header.linkedin}
            onChange={(e) => update((d) => { d.header.linkedin = e.target.value; })}
            placeholder="LinkedIn URL (optional)"
            className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
          />
        </div>
      </section>

      {/* Education */}
      <section className="space-y-3 rounded-md border border-neutral-200 bg-white p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Education
        </h2>
        {data.education.map((edu, idx) => (
          <div key={idx} className="space-y-2 border-t border-neutral-100 pt-2 first:border-t-0 first:pt-0">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={edu.school}
                onChange={(e) => update((d) => { d.education[idx].school = e.target.value; })}
                placeholder="School"
                className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
              />
              <input
                type="text"
                value={edu.graduation}
                onChange={(e) => update((d) => { d.education[idx].graduation = e.target.value; })}
                placeholder="Graduation"
                className="rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <input
              type="text"
              value={edu.degree}
              onChange={(e) => update((d) => { d.education[idx].degree = e.target.value; })}
              placeholder="Degree / focus"
              className="w-full rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
            />
            <input
              type="text"
              value={edu.coursework}
              onChange={(e) => update((d) => { d.education[idx].coursework = e.target.value; })}
              placeholder="Relevant coursework (optional)"
              className="w-full rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
            />
            <input
              type="text"
              value={edu.notes}
              onChange={(e) => update((d) => { d.education[idx].notes = e.target.value; })}
              placeholder="Notes / honors"
              className="w-full rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
            />
          </div>
        ))}
      </section>

      {/* Experience */}
      <section className="space-y-3 rounded-md border border-neutral-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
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
            className="cursor-pointer rounded border border-neutral-300 px-2 py-1 text-xs font-medium hover:bg-neutral-100"
          >
            + Add
          </button>
        </div>
        {data.experience.map((exp, idx) => (
          <div key={idx} className="space-y-2 rounded border border-neutral-200 p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={exp.role}
                onChange={(e) => update((d) => { d.experience[idx].role = e.target.value; })}
                placeholder="Role"
                className="rounded border border-neutral-300 px-2.5 py-1 text-sm"
              />
              <input
                type="text"
                value={exp.dates}
                onChange={(e) => update((d) => { d.experience[idx].dates = e.target.value; })}
                placeholder="Dates"
                className="rounded border border-neutral-300 px-2.5 py-1 text-sm"
              />
            </div>
            <input
              type="text"
              value={exp.organization}
              onChange={(e) => update((d) => { d.experience[idx].organization = e.target.value; })}
              placeholder="Organization"
              className="w-full rounded border border-neutral-300 px-2.5 py-1 text-sm"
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
              className="w-full rounded border border-neutral-300 px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => update((d) => { d.experience.splice(idx, 1); })}
              className="cursor-pointer text-xs text-red-600 hover:underline"
            >
              Delete role
            </button>
          </div>
        ))}
      </section>

      {/* Projects */}
      <section className="space-y-3 rounded-md border border-neutral-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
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
            className="cursor-pointer rounded border border-neutral-300 px-2 py-1 text-xs font-medium hover:bg-neutral-100"
          >
            + Add
          </button>
        </div>
        {data.projects.map((proj, idx) => (
          <div key={idx} className="space-y-2 rounded border border-neutral-200 p-3">
            <input
              type="text"
              value={proj.title}
              onChange={(e) => update((d) => { d.projects[idx].title = e.target.value; })}
              placeholder="Project title"
              className="w-full rounded border border-neutral-300 px-2.5 py-1 text-sm"
            />
            <input
              type="text"
              value={proj.stack}
              onChange={(e) => update((d) => { d.projects[idx].stack = e.target.value; })}
              placeholder="Tech stack"
              className="w-full rounded border border-neutral-300 px-2.5 py-1 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={proj.linkLabel}
                onChange={(e) => update((d) => { d.projects[idx].linkLabel = e.target.value; })}
                placeholder="Link label"
                className="rounded border border-neutral-300 px-2.5 py-1 text-xs"
              />
              <input
                type="url"
                value={proj.linkUrl}
                onChange={(e) => update((d) => { d.projects[idx].linkUrl = e.target.value; })}
                placeholder="https://..."
                className="rounded border border-neutral-300 px-2.5 py-1 text-xs"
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
              className="w-full rounded border border-neutral-300 px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => update((d) => { d.projects.splice(idx, 1); })}
              className="cursor-pointer text-xs text-red-600 hover:underline"
            >
              Delete project
            </button>
          </div>
        ))}
      </section>

      {/* Skills */}
      <section className="space-y-2 rounded-md border border-neutral-200 bg-white p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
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
            <label className="block text-[11px] font-medium text-neutral-600">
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
              className="mt-0.5 w-full rounded border border-neutral-300 px-2.5 py-1.5 text-xs"
            />
          </div>
        ))}
      </section>

      {/* Honors & Activities */}
      <section className="space-y-3 rounded-md border border-neutral-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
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
            className="cursor-pointer rounded border border-neutral-300 px-2 py-1 text-xs font-medium hover:bg-neutral-100"
          >
            + Add
          </button>
        </div>
        {data.honorsAndActivities.map((item, idx) => (
          <div key={idx} className="space-y-2 rounded border border-neutral-200 p-3">
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={item.title}
                onChange={(e) => update((d) => { d.honorsAndActivities[idx].title = e.target.value; })}
                placeholder="Title"
                className="col-span-2 rounded border border-neutral-300 px-2.5 py-1 text-sm"
              />
              <input
                type="text"
                value={item.date}
                onChange={(e) => update((d) => { d.honorsAndActivities[idx].date = e.target.value; })}
                placeholder="Date"
                className="rounded border border-neutral-300 px-2.5 py-1 text-sm"
              />
            </div>
            <input
              type="text"
              value={item.detail}
              onChange={(e) => update((d) => { d.honorsAndActivities[idx].detail = e.target.value; })}
              placeholder="Detail"
              className="w-full rounded border border-neutral-300 px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => update((d) => { d.honorsAndActivities.splice(idx, 1); })}
              className="cursor-pointer text-xs text-red-600 hover:underline"
            >
              Delete item
            </button>
          </div>
        ))}
      </section>

      <div className="rounded-md border border-neutral-200 bg-white p-4">
        <label className="block text-xs font-medium text-neutral-600">
          Commit Message (optional)
        </label>
        <input
          type="text"
          value={commitMessage}
          onChange={(e) => onCommitMessageChange(e.target.value)}
          placeholder="chore(resume): update resume.json"
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
        />
      </div>
    </div>
  );
}
