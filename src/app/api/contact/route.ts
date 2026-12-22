import { NextResponse } from "next/server";

const RECIPIENT_EMAIL = "me@pavan-sankiliraj.cv";
const SENDER_EMAIL = "Portfolio Contact <contact@pavan-sankiliraj.cv>";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;

const ipHits = new Map<string, number[]>();

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = ipHits.get(ip) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function buildMailtoFallback(name: string, email: string, message: string): string {
  const subject = `Portfolio message from ${name}`;
  const body = `From: ${name} <${email}>\n\n${message}`;
  return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function POST(request: Request) {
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

  const record = body as {
    name?: unknown;
    email?: unknown;
    message?: unknown;
  };

  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";

  if (name.length < 1 || name.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid name (1–100 characters)." },
      { status: 400 },
    );
  }

  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  if (message.length < 5 || message.length > 2000) {
    return NextResponse.json(
      { ok: false, error: "Message must be between 5 and 2000 characters." },
      { status: 400 },
    );
  }

  const mailtoUrl = buildMailtoFallback(name, email, message);
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      ok: true,
      mode: "mailto",
      mailtoUrl,
      message: "Email relay isn't configured in this environment — open the pre-filled email draft below.",
    });
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many messages. Please wait a few minutes." },
      { status: 429 },
    );
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: SENDER_EMAIL,
        to: [RECIPIENT_EMAIL],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      console.error("[api/contact] Resend API error:", {
        status: res.status,
        statusText: res.statusText,
        body: errorBody,
      });
      return NextResponse.json({
        ok: true,
        mode: "mailto",
        mailtoUrl,
        message: "Relay unavailable right now — open the pre-filled email draft below.",
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "resend",
      message: "Message sent to Pavan!",
    });
  } catch (err) {
    console.error("[api/contact] Resend fetch failed:", err);
    return NextResponse.json({
      ok: true,
      mode: "mailto",
      mailtoUrl,
      message: "Relay unreachable right now — open the pre-filled email draft below.",
    });
  }
}
