import { toNextJsHandler } from "better-auth/next-js";
import { auth, missingAdminSettings } from "@/lib/auth";

const unavailable = () => Response.json({ error: "Admin login is not configured" }, { status: 503 });

export async function GET(request: Request) {
  return missingAdminSettings.length > 0 ? unavailable() : toNextJsHandler(auth()).GET(request);
}

export async function POST(request: Request) {
  return missingAdminSettings.length > 0 ? unavailable() : toNextJsHandler(auth()).POST(request);
}
