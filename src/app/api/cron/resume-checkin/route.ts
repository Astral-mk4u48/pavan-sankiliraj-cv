import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createResumeMagicToken } from "@/lib/resume-auth";

const SENDER_EMAIL = "Pavan Resume Check-In <contact@pavan-sankiliraj.cv>";
const RECIPIENT_EMAIL = "me@pavan-sankiliraj.cv";
const BASE_UPDATE_URL = "https://pavan-sankiliraj.cv/resume/update";
const EMAIL_SUBJECT = "Weekly Resume Check-In — Anything new to add?";

function isBearerAuthorized(header: string | null, expected: string): boolean {
  if (!header || !header.startsWith("Bearer ")) return false;
  const provided = header.slice("Bearer ".length).trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

const CHECKLIST: Array<{ section: string; detail: string }> = [
  {
    section: "Profile & Photo",
    detail: "Bio/tagline, location, links, or a new headshot",
  },
  {
    section: "Education & Test Scores",
    detail: "New coursework, GPA, or SAT/AP scores",
  },
  {
    section: "Experience & Leadership",
    detail: "New roles, clubs, or updated dates and bullets",
  },
  {
    section: "Projects & Links",
    detail: "New GitHub repos, live demos, or hardware/robotics builds",
  },
  {
    section: "Skills",
    detail: "New languages, frameworks, or hardware/tools",
  },
  {
    section: "Honors, Awards & Milestones",
    detail: "Hackathons, science fairs, service hours, or Taekwondo belt rank",
  },
];

function buildEmailContent(magicUrl: string, hasMagicToken: boolean) {
  const text = [
    "Weekly Resume Check-In",
    "",
    "Anything across your resume worth updating this week?",
    "",
    ...CHECKLIST.map((item) => `- ${item.section}: ${item.detail}`),
    "",
    hasMagicToken
      ? `1-click unlock (valid 7 days): ${magicUrl}`
      : `Open updater: ${magicUrl}`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:28px 16px;background-color:#E6E5E0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111214;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background-color:#FFFFFF;border:1px solid #CFCBC2;border-top:3px solid #D92338;">
      <tr>
        <td style="padding:28px 32px;">
          <p style="margin:0 0 6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#B81B2D;font-weight:600;">
            pavan-sankiliraj.cv // weekly check-in
          </p>
          <h1 style="margin:0 0 10px;font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#111214;">
            Anything new to add to your resume?
          </h1>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#52545C;">
            Skip anything unchanged. Tap below to open the guided updater and publish straight to <code style="font-family:ui-monospace,monospace;font-size:12px;color:#111214;">main</code>.
          </p>

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #CFCBC2;margin-bottom:24px;">
            ${CHECKLIST.map(
              (item) => `
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #E6E5E0;vertical-align:top;">
                <strong style="display:block;font-size:13px;color:#111214;">${item.section}</strong>
                <span style="font-size:12px;color:#52545C;">${item.detail}</span>
              </td>
            </tr>`,
            ).join("")}
          </table>

          <a href="${magicUrl}" style="display:inline-block;padding:12px 22px;background-color:#D92338;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;">
            ${hasMagicToken ? "Update Resume (1-Click Unlock) &rarr;" : "Open Resume Updater &rarr;"}
          </a>

          <p style="margin:20px 0 0;font-size:11px;line-height:1.5;color:#52545C;">
            ${
              hasMagicToken
                ? "This private magic link automatically unlocks the editor and expires in 7 days. Keep this email private."
                : "Sign in using your RESUME_ADMIN_SECRET passphrase."
            }
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { text, html };
}

async function handleCheckin(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return NextResponse.json(
      { ok: false, error: "CRON_SECRET is not configured." },
      { status: 503 },
    );
  }

  const authHeader = request.headers.get("authorization");
  if (!isBearerAuthorized(authHeader, cronSecret)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 },
    );
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return NextResponse.json(
      { ok: false, error: "RESEND_API_KEY is not configured." },
      { status: 503 },
    );
  }

  const adminSecret = process.env.RESUME_ADMIN_SECRET?.trim();
  const hasMagicToken = Boolean(adminSecret);
  const magicUrl = adminSecret
    ? `${BASE_UPDATE_URL}?token=${encodeURIComponent(createResumeMagicToken(adminSecret, 7))}`
    : BASE_UPDATE_URL;

  const { text, html } = buildEmailContent(magicUrl, hasMagicToken);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: SENDER_EMAIL,
        to: [RECIPIENT_EMAIL],
        subject: EMAIL_SUBJECT,
        text,
        html,
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      console.error("[api/cron/resume-checkin] Resend API error:", {
        status: res.status,
        statusText: res.statusText,
        body: errorBody,
      });
      return NextResponse.json(
        { ok: false, error: "Resend rejected check-in email.", status: res.status },
        { status: 502 },
      );
    }

    const data = (await res.json()) as { id?: string };
    return NextResponse.json({
      ok: true,
      id: data.id ?? null,
      to: RECIPIENT_EMAIL,
      subject: EMAIL_SUBJECT,
      magicLinkIncluded: hasMagicToken,
    });
  } catch (err) {
    console.error("[api/cron/resume-checkin] Resend fetch failed:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to reach Resend API." },
      { status: 502 },
    );
  }
}

export async function GET(request: Request) {
  return handleCheckin(request);
}

export async function POST(request: Request) {
  return handleCheckin(request);
}
