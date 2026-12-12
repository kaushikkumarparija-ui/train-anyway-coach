import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/auth";
import { toast } from "sonner";
import { Zap, Mail, Sparkles, Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — TrainAnyway" },
      { name: "description", content: "Sign in to your AI fitness coach." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    if (!loading && session) navigate({ to: "/chat", replace: true });
  }, [loading, session, navigate]);

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    setSending(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success("Check your inbox");
  }

  async function tryDemo() {
    setDemoLoading(true);
    let { error } = await supabase.auth.signInWithPassword({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    });
    if (error) {
      const up = await supabase.auth.signUp({
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
        options: { emailRedirectTo: window.location.origin },
      });
      if (up.error && !up.data.session) {
        setDemoLoading(false);
        return toast.error(up.error.message);
      }
      if (!up.data.session) {
        const retry = await supabase.auth.signInWithPassword({
          email: DEMO_EMAIL,
          password: DEMO_PASSWORD,
        });
        error = retry.error;
      } else {
        error = null;
      }
    }
    setDemoLoading(false);
    if (error) return toast.error(error.message);
    navigate({ to: "/chat", replace: true });
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-6 pb-8 pt-16">
      <div>
        <div className="flex items-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl gradient-primary shadow-glow">
            <Zap className="h-6 w-6 text-primary-foreground" strokeWidth={2.5} />
          </span>
          <span className="font-display text-2xl font-black tracking-tight">TrainAnyway</span>
        </div>
        <h1 className="mt-10 font-display text-4xl font-black leading-tight">
          Train <span className="text-gradient">anyway</span>.<br />
          Anywhere.
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your AI coach adapts your plan to whatever the day throws at you.
        </p>

        <form onSubmit={sendMagicLink} className="mt-10 space-y-3">
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Email
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface/70 px-3 focus-within:ring-1 focus-within:ring-primary/60">
            <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            disabled={sending || sent}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface py-3 text-sm font-semibold text-foreground transition hover:bg-surface-2 disabled:opacity-60"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            {sent ? "Magic link sent" : "Email me a magic link"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-wider text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>

        <button
          onClick={tryDemo}
          disabled={demoLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-3.5 text-sm font-bold text-primary-foreground shadow-glow transition hover:opacity-95 disabled:opacity-70"
        >
          {demoLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          Try the demo
        </button>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          No signup — jump straight into a sample account.
        </p>
      </div>

      <p className="text-center text-[11px] text-muted-foreground">
        By continuing you agree to our terms.
      </p>
    </div>
  );
}
