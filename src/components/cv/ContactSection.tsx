"use client";

import { useState } from "react";
import { SITE_CONFIG } from "@/data/portfolio";

const DISCORD_HANDLE = "m4ku48";
const TELEMETRY_URL = "https://astral-node-telemetry.vercel.app";

interface ContactApiResponse {
  ok: boolean;
  mode?: "resend" | "mailto";
  mailtoUrl?: string;
  message?: string;
  error?: string;
}

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<"email" | "discord" | null>(
    null,
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactApiResponse | null>(null);

  const handleCopy = async (field: "email" | "discord", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard may be blocked in restricted browser contexts.
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setResult(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = (await response.json()) as ContactApiResponse;
      setResult(data);

      if (data.ok && data.mode === "resend") {
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setResult({
        ok: false,
        error: "Could not reach the message endpoint. Email me directly instead.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="border-t border-hairline py-20 sm:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="grid gap-10 border border-hairline bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Direct Channels (5 cols) — no phone number, no city */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Contact
            </h2>
            <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-ink-secondary">
              Reach out about robotics research, systems engineering, full-stack
              collaboration, or non-profit technical work.
            </p>

            <dl className="mt-8 divide-y divide-hairline border-y border-hairline">
              <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div>
                  <dt className="font-mono text-[11px] text-ink-secondary">
                    Email
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-ink">
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="transition-colors hover:text-accent"
                    >
                      {SITE_CONFIG.email}
                    </a>
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy("email", SITE_CONFIG.email)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center whitespace-nowrap border border-hairline bg-canvas px-2.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-ink hover:text-ink"
                >
                  {copiedField === "email" ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div>
                  <dt className="font-mono text-[11px] text-ink-secondary">
                    Discord
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-medium text-ink">
                    {DISCORD_HANDLE}
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy("discord", DISCORD_HANDLE)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center whitespace-nowrap border border-hairline bg-canvas px-2.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-ink hover:text-ink"
                >
                  {copiedField === "discord" ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="py-3.5">
                <dt className="font-mono text-[11px] text-ink-secondary">
                  GitHub
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-accent"
                  >
                    github.com/Astral-mk4u48
                  </a>
                </dd>
              </div>

              <div className="py-3.5">
                <dt className="font-mono text-[11px] text-ink-secondary">
                  Telemetry
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  <a
                    href={TELEMETRY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-accent"
                  >
                    astral-node-telemetry.vercel.app
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Message Form (7 cols) */}
          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[11px] text-ink-secondary"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 min-h-[42px] w-full border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-secondary/60 focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[11px] text-ink-secondary"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-[42px] w-full border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-secondary/60 focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-[11px] text-ink-secondary"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                minLength={5}
                maxLength={2000}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What are you building or reaching out about?"
                className="mt-1.5 w-full resize-y border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-ink-secondary/60 focus:border-ink focus:outline-none"
              />
            </div>

            {result ? (
              <div
                role="status"
                aria-live="polite"
                className={`border px-4 py-3 text-sm ${
                  result.ok
                    ? "border-hairline bg-elevated text-ink"
                    : "border-accent bg-elevated text-accent"
                }`}
              >
                <p>{result.message ?? result.error}</p>
                {result.ok && result.mode === "mailto" && result.mailtoUrl ? (
                  <a
                    href={result.mailtoUrl}
                    className="mt-2 inline-flex min-h-[36px] items-center border border-ink bg-ink px-3 font-mono text-xs text-canvas transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink"
                  >
                    Open pre-filled email draft
                  </a>
                ) : null}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap bg-accent px-6 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Send Message"}
              </button>
              <span className="font-mono text-[11px] text-ink-secondary">
                Direct reply via {SITE_CONFIG.email}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
