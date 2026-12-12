import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Send, Moon, LogOut, Check } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — TrainAnyway" }] }),
  component: SettingsPage,
});

const TELEGRAM_BOT = "Kaushikiii_bot";

type Profile = {
  user_id: string;
  name: string | null;
  telegram_chat_id: string | null;
  quiet_hours: { start?: string; end?: string } | null;
};

function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("user_id, name, telegram_chat_id, quiet_hours")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data as unknown as Profile | null));
  }, [user]);

  const telegramConnected = Boolean(profile?.telegram_chat_id);

  async function toggleTelegram() {
    if (!user) return;
    if (telegramConnected) {
      const { error } = await supabase
        .from("profiles")
        .update({ telegram_chat_id: null })
        .eq("user_id", user.id);
      if (error) return toast.error(error.message);
      setProfile((p) => (p ? { ...p, telegram_chat_id: null } : p));
      toast.success("Telegram disconnected");
      return;
    }
    // One-time token -> deep link; the bot's /start handler completes the link.
    const token = crypto.randomUUID().replace(/-/g, "");
    const { error } = await supabase.from("link_tokens").insert({ token, user_id: user.id });
    if (error) return toast.error(error.message);
    window.open(`https://t.me/${TELEGRAM_BOT}?start=${token}`, "_blank");
    toast.info("Opening Telegram — press Start to finish connecting");
  }

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="flex-1 px-4 pb-8 pt-6">
      <header className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Settings</p>
        <h1 className="mt-1 font-display text-3xl font-black">You</h1>
      </header>

      <section className="mb-4 rounded-2xl border border-border/60 bg-surface/60 p-4 shadow-card">
        <p className="text-xs text-muted-foreground">Signed in as</p>
        <p className="mt-1 truncate font-display text-lg font-bold">
          {profile?.name ?? user?.email}
        </p>
        <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
      </section>

      <section className="mb-4 rounded-2xl border border-border/60 bg-surface/60 p-4 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
            <Send className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">Telegram</p>
            <p className="text-[11px] text-muted-foreground">
              {telegramConnected
                ? "Chat with your coach from Telegram"
                : "Get nudges without opening the app"}
            </p>
          </div>
          <button
            onClick={toggleTelegram}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              telegramConnected
                ? "bg-success text-success-foreground"
                : "gradient-primary text-primary-foreground shadow-glow"
            }`}
          >
            {telegramConnected ? (
              <span className="inline-flex items-center gap-1">
                <Check className="h-3 w-3" /> Connected
              </span>
            ) : (
              "Connect"
            )}
          </button>
        </div>
      </section>

      <section className="mb-4 rounded-2xl border border-border/60 bg-surface/60 p-4 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
            <Moon className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold">Quiet hours</p>
            <p className="text-[11px] text-muted-foreground">
              No coach messages during this window
            </p>
          </div>
          <p className="font-display text-sm font-bold tabular-nums">
            {profile?.quiet_hours?.start ?? "—"} → {profile?.quiet_hours?.end ?? "—"}
          </p>
        </div>
      </section>

      <button
        onClick={signOut}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 py-3 text-sm font-bold text-destructive"
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>
    </div>
  );
}
