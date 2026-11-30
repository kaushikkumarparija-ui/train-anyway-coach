import { supabase } from "@/integrations/supabase/client";

export type SessionCard = {
  id?: string;
  title: string;
  duration_min?: number;
  intensity?: string;
  exercises?: Array<{ name: string; detail?: string; thumbnail?: string }>;
};

export type WebhookReply = {
  reply: string;
  cards?: SessionCard[];
};

export async function postToCoach(
  userId: string,
  message: string,
): Promise<WebhookReply> {
  const url = import.meta.env.VITE_N8N_CHAT_WEBHOOK as string | undefined;
  if (!url) {
    return {
      reply:
        "⚠️ Coach webhook not configured. Set VITE_N8N_CHAT_WEBHOOK in your environment to connect the AI coach.",
      cards: [],
    };
  }
  try {
    // The coach verifies this Supabase access token and takes the user's
    // identity from it, so nobody can chat as another user by sending their id.
    // (Sent in the body rather than an Authorization header to keep the
    // webhook's CORS preflight unchanged.)
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;
    if (!accessToken) {
      return { reply: "Your session has expired — please sign in again.", cards: [] };
    }
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, message, access_token: accessToken }),
    });
    if (!res.ok) throw new Error(`Webhook ${res.status}`);
    const data = (await res.json()) as WebhookReply;
    return { reply: data.reply ?? "", cards: data.cards ?? [] };
  } catch (e) {
    console.error(e);
    return {
      reply: "Sorry — I couldn't reach the coach just now. Try again in a moment.",
      cards: [],
    };
  }
}
