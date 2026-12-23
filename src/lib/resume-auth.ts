import { createHmac, timingSafeEqual } from "node:crypto";

interface MagicTokenPayload {
  purpose: "resume-update";
  iat: number;
  exp: number;
}

function timingSafeMatch(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr, "utf8");
  const b = Buffer.from(bStr, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function createResumeMagicToken(
  secret: string,
  ttlDays = 7,
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: MagicTokenPayload = {
    purpose: "resume-update",
    iat: nowSec,
    exp: nowSec + ttlDays * 24 * 60 * 60,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

export function verifyResumeMagicToken(token: string, secret: string): boolean {
  if (!token || !secret) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
  if (!timingSafeMatch(providedSig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as Partial<MagicTokenPayload>;
    if (decoded.purpose !== "resume-update") return false;
    if (typeof decoded.exp !== "number") return false;
    const nowSec = Math.floor(Date.now() / 1000);
    return decoded.exp > nowSec;
  } catch {
    return false;
  }
}

export function verifyResumeAdminAuth(
  opts: { secret?: string; token?: string },
  expectedSecret: string,
): boolean {
  if (!expectedSecret) return false;
  if (opts.token && verifyResumeMagicToken(opts.token.trim(), expectedSecret)) {
    return true;
  }
  if (opts.secret && timingSafeMatch(opts.secret, expectedSecret)) {
    return true;
  }
  return false;
}
