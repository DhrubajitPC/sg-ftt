import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const info: Record<string, unknown> = {
    status: "ok",
    timestamp: new Date().toISOString(),
  };

  try {
    const { db } = await import("@/lib/db/client");
    await db.execute(sql`SELECT 1`);
    info.db = "connected";
  } catch {
    info.db = "unavailable";
  }

  return NextResponse.json(info);
}
