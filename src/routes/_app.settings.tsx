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

type Profile = {
  id: string;
  username: string | null;
  telegram_connected: boolean;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
};

function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data as Profile | null));
  }, [user]);

  async function toggleTelegram() {
    if (!user || !profile) return;
    const next = !profile.telegram_connected;
    const { error } = await supabase
      .from("profiles")
      .update({ telegram_connected: next })
      .eq("id", user.id);
    if (error) return toast.error(error.message);
    setProfile({ ...profile, telegram_connected: next });
    toast.success(next ? "Telegram connected" : "Telegram disconnected");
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
          {profile?.username ?? user?.email}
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
              {profile?.telegram_connected
                ? "Chat with your coach from Telegram"
                : "Get nudges without opening the app"}
            </p>
          </div>
          <button
            onClick={toggleTelegram}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              profile?.telegram_connected
                ? "bg-success text-success-foreground"
                : "gradient-primary text-primary-foreground shadow-glow"
            }`}
          >
            {profile?.telegram_connected ? (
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
            <p className="text-[11px] text-muted-foreground">No coach messages during this window</p>
          </div>
          <p className="font-display text-sm font-bold tabular-nums">
            {profile?.quiet_hours_start ?? "—"} → {profile?.quiet_hours_end ?? "—"}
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
