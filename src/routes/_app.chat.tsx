import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { postToCoach, type SessionCard as SessionCardType } from "@/lib/webhook";
import { SessionCard } from "@/components/SessionCard";
import { Send, Zap, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_app/chat")({
  head: () => ({ meta: [{ title: "Chat — TrainAnyway" }] }),
  component: ChatPage,
});

type Message = {
  id: string;
  role: "user" | "coach";
  content: string;
  cards: SessionCardType[];
  created_at: string;
};

function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(200)
      .then(({ data }) => setMessages((data as unknown as Message[]) ?? []));
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, sending]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);

    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      role: "user",
      content: text,
      cards: [],
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, optimistic]);

    const { data: userRow } = await supabase
      .from("messages")
      .insert({ user_id: user.id, role: "user", content: text })
      .select()
      .single();
    if (userRow) {
      setMessages((m) => m.map((x) => (x.id === optimistic.id ? (userRow as unknown as Message) : x)));
    }

    const reply = await postToCoach(user.id, text);
    const { data: coachRow } = await supabase
      .from("messages")
      .insert({
        user_id: user.id,
        role: "coach",
        content: reply.reply,
        cards: reply.cards ?? [],
      })
      .select()
      .single();
    if (coachRow) setMessages((m) => [...m, coachRow as unknown as Message]);
    setSending(false);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-border/60 bg-background/85 px-4 py-3 backdrop-blur-xl">
        <span className="grid h-8 w-8 place-items-center rounded-full gradient-primary">
          <Zap className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
        </span>
        <div>
          <p className="font-display text-sm font-bold leading-tight">Coach</p>
          <p className="text-[10px] text-muted-foreground">Online · replies in seconds</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 no-scrollbar">
        {messages.length === 0 && !sending && (
          <div className="mx-auto mt-16 max-w-[280px] text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl gradient-primary shadow-glow">
              <Zap className="h-7 w-7 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <p className="mt-4 font-display text-lg font-bold">Say hi to your coach</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ask for today's session, tweak your plan, or share how you're feeling.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {messages.map((m) => (
            <MessageRow key={m.id} m={m} userId={user!.id} />
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              Coach is thinking…
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={send}
        className="sticky bottom-0 border-t border-border/60 bg-background/85 px-3 py-3 backdrop-blur-xl"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-border bg-surface/70 px-3 py-2 focus-within:ring-1 focus-within:ring-primary/60">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(e as unknown as React.FormEvent);
              }
            }}
            placeholder="Message your coach…"
            rows={1}
            className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full gradient-primary text-primary-foreground shadow-glow transition disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

function MessageRow({ m, userId }: { m: Message; userId: string }) {
  const isUser = m.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] ${isUser ? "" : "w-full"}`}>
        {isUser ? (
          <div className="rounded-2xl rounded-br-sm gradient-primary px-3.5 py-2 text-sm font-medium text-primary-foreground shadow-glow">
            {m.content}
          </div>
        ) : (
          <>
            {m.content && (
              <div className="rounded-2xl rounded-bl-sm bg-surface/70 px-3.5 py-2 text-sm text-foreground">
                {m.content}
              </div>
            )}
            {m.cards?.map((c, i) => (
              <SessionCard key={i} card={c} userId={userId} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
