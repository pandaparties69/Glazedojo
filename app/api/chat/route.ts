import Anthropic, { CredentialsError } from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { z } from "zod";
import { runChat } from "../../../lib/chat";
import { chatEnabled } from "../../../lib/chatConfig";

export const maxDuration = 60;

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) })).min(1).max(30)
    .refine((m) => m[m.length - 1].role === "user", "The last message must be from the user."),
});

export async function POST(req: Request) {
  if (!chatEnabled()) return NextResponse.json({ error: "The glaze chat is turned off." }, { status: 503 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid chat request." }, { status: 400 });
  try {
    return NextResponse.json(await runChat(parsed.data.messages));
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return NextResponse.json({ error: "Claude is busy right now. Try again in a minute." }, { status: 429 });
    if (err instanceof CredentialsError || err instanceof Anthropic.AuthenticationError) return NextResponse.json({ error: "The Claude chat isn't set up yet: add ANTHROPIC_API_KEY." }, { status: 503 });
    if (err instanceof Anthropic.APIError) return NextResponse.json({ error: "Claude couldn't answer just now. Try again." }, { status: 502 });
    console.error(err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
