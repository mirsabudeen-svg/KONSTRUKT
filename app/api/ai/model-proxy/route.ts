import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function isAllowedModelHost(hostname: string) {
  if (hostname === "assets.meshy.ai") return true;
  if (hostname.endsWith(".supabase.co")) return true;
  return false;
}

export async function GET(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawUrl = new URL(request.url).searchParams.get("url");

  if (!rawUrl) {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  let parsed: URL;

  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: "Invalid url" }, { status: 400 });
  }

  if (parsed.protocol !== "https:") {
    return NextResponse.json({ error: "Invalid url protocol" }, { status: 400 });
  }

  if (!isAllowedModelHost(parsed.hostname)) {
    return NextResponse.json({ error: "Forbidden host" }, { status: 403 });
  }

  const upstream = await fetch(rawUrl);

  if (!upstream.ok) {
    return NextResponse.json(
      { error: "Failed to fetch model file" },
      { status: upstream.status },
    );
  }

  const buffer = await upstream.arrayBuffer();
  const contentType =
    upstream.headers.get("content-type") ?? "application/octet-stream";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
