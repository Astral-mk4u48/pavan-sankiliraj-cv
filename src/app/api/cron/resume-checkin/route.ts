import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

const SENDER_EMAIL = "Pavan Resume Check-In <contact@pavan-sankiliraj.cv>";
const RECIPIENT_EMAIL = "me@pavan-sankiliraj.cv";
const UPDATE_URL = "https://pavan-sankiliraj.cv/resume/update";
const EMAIL_SUBJECT = "Weekly Resume Check-In — Anything new to add?";

function isBearerAuthorized(header: string | null, expected: string): boolean {
  if (!header || !header.startsWith("Bearer ")) return false;
  const provided = header.slice("Bearer ".length).trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function buildEmailContent() {
  const prompts = [
    "Any new projects or launches?",
    "New Taekwondo belt or milestone?",
    "New competitions, awards, or hackathons?",
    "Updated community service hours or leadership roles?",
    "New technical skills or coursework?",
  ];

  const text = [
    "Weekly Resume Check-In",
    "",
    "Take 60 seconds to log anything new from this week:",
    ...prompts.map((p) => `- ${p}`),
    "",
    `Update your resume: ${UPDATE_URL}`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
      <tr>
        <td style="padding:28px 32px;">
          <h1 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#111111;">
            Weekly Resume Check-In
          </h1>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#4b5563;">
            Anything new worth adding to your printable resume this week?
          </p>
          <ul style="margin:0 0 24px;padding-left:20px;font-size:14px;line-height:1.7;color:#111827;">
            ${prompts.map((p) => `<li>${p}</li>`).join("\n            ")}
          </ul>
          <a href="${UPDATE_URL}" style="display:inline-block;padding:12px 22px;background-color:#111111;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;border-radius:4px;">
            Open Resume Updater &rarr;
          </a>
          <p style="margin:24px 0 0;font-size:12px;color:#6b7280;">
            Or open directly: <a href="${UPDATE_URL}" style="color:#111827;">${UPDATE_URL}</a>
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

  const { text, html } = buildEmailContent();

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
