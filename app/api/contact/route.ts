import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { url, connected } from "../../../lib/profile";
const input = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.email().max(254),
    message: z.string().trim().min(1).max(3000),
  })
  .strict();
export async function POST(request: Request) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!connected || !secret) return new Response(null, { status: 503 });
  if (Number(request.headers.get("content-length")) > 20000)
    return new Response(null, { status: 413 });
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const db = createClient(url!, secret, { auth: { persistSession: false } });
  const { error } = await db.from("messages").insert(parsed.data);
  return new Response(null, {
    status: error ? (error.message.includes("rate limited") ? 429 : 503) : 201,
  });
}
