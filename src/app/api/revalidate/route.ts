import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { GITHUB_CACHE_TAG } from "@/lib/github";

function isAuthorized(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function handleRevalidate(request: Request) {
  const expected = process.env.REVALIDATE_SECRET?.trim();
  if (!expected) {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET is not configured." },
      { status: 503 },
    );
  }

  const url = new URL(request.url);
  const provided =
    url.searchParams.get("secret") ?? request.headers.get("x-revalidate-secret");

  if (!isAuthorized(provided, expected)) {
    return NextResponse.json(
      { ok: false, error: "Invalid revalidation secret." },
      { status: 401 },
    );
  }

  revalidateTag(GITHUB_CACHE_TAG, { expire: 0 });
  revalidatePath("/");

  return NextResponse.json({
    ok: true,
    revalidated: true,
    tag: GITHUB_CACHE_TAG,
    path: "/",
    timestamp: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return handleRevalidate(request);
}

export async function POST(request: Request) {
  return handleRevalidate(request);
}
