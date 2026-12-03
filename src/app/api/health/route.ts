import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "civicfix-frontend",
    timestamp: new Date().toISOString(),
  });
}
