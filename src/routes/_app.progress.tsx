import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Droplet, Flame, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_app/progress")({
  head: () => ({ meta: [{ title: "Progress — TrainAnyway" }] }),
  component: ProgressPage,
});

type Log = { id: string; status: string; logged_at: string };
type Water = { id: string; amount_ml: number; logged_at: string };
type SessionRow = {
  id: string;
  status: string | null;
  scheduled_date: string | null;
  completed_at: string | null;
};

function weekKey(d: Date) {
  const s = new Date(d);
  const day = (s.getDay() + 6) % 7;
  s.setHours(0, 0, 0, 0);
  s.setDate(s.getDate() - day);
  return s.toISOString().slice(0, 10);
}
function weekLabel(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function ProgressPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<Log[]>([]);
  const [waterToday, setWaterToday] = useState(0);
  const [plannedByWeek, setPlannedByWeek] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const since = new Date();
    since.setDate(since.getDate() - 70);
    const startDate = since.toISOString().slice(0, 10);

    // One sessions query drives both "planned" and "completed" (status lives on the row).
    supabase
      .from("sessions")
      .select("id, status, scheduled_date, completed_at")
      .eq("user_id", user.id)
      .gte("scheduled_date", startDate)
      .then(({ data }) => {
        const rows = (data ?? []) as unknown as SessionRow[];
        const map: Record<string, number> = {};
        rows.forEach((s) => {
          if (!s.scheduled_date) return;
          const k = weekKey(new Date(s.scheduled_date + "T00:00:00"));
          map[k] = (map[k] ?? 0) + 1;
        });
        setPlannedByWeek(map);
        setLogs(
          rows
            .filter((s) => s.status && s.status !== "planned")
            .map((s) => ({
              id: s.id,
              status: s.status as string,
              logged_at: s.completed_at ?? `${s.scheduled_date}T12:00:00Z`,
            })),
        );
      });

    const startToday = new Date();
    startToday.setHours(0, 0, 0, 0);
    supabase
      .from("water_logs")
      .select("id, amount_ml, logged_at")
      .eq("user_id", user.id)
      .gte("logged_at", startToday.toISOString())
      .then(({ data }) =>
        setWaterToday(
          ((data ?? []) as unknown as Water[]).reduce((sum, w) => sum + w.amount_ml, 0),
        ),
      );
  }, [user]);

  async function addWater() {
    if (!user || saving) return;
    setSaving(true);
    const { error } = await supabase
      .from("water_logs")
      .insert({ user_id: user.id, amount_ml: 250 });
    setSaving(false);
    if (!error) setWaterToday((w) => w + 250);
  }

  // group logs by week
  const completedByWeek: Record<string, number> = {};
  logs
    .filter((l) => l.status === "done" || l.status === "partial")
    .forEach((l) => {
      const k = weekKey(new Date(l.logged_at));
      completedByWeek[k] = (completedByWeek[k] ?? 0) + 1;
    });

  // streak of consistent weeks (at least one completed session)
  let streak = 0;
  const cursor = new Date();
  while (true) {
    const k = weekKey(cursor);
    if ((completedByWeek[k] ?? 0) > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 7);
    } else break;
    if (streak > 52) break;
  }

  const thisWeek = weekKey(new Date());
  const planned = plannedByWeek[thisWeek] ?? 0;
  const completed = completedByWeek[thisWeek] ?? 0;
  const adherence = planned === 0 ? 0 : Math.min(100, Math.round((completed / planned) * 100));

  const weekKeys = Array.from(
    new Set([...Object.keys(plannedByWeek), ...Object.keys(completedByWeek)]),
  )
    .sort()
    .reverse()
    .slice(0, 8);

  const waterGoal = 2500;
  const waterPct = Math.min(100, Math.round((waterToday / waterGoal) * 100));

  return (
    <div className="flex-1 px-4 pb-8 pt-6">
      <header className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Progress</p>
        <h1 className="mt-1 font-display text-3xl font-black">Keep the streak</h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border/60 bg-surface/60 p-4 shadow-card">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Flame className="h-3.5 w-3.5 text-accent" /> Streak
          </div>
          <p className="mt-2 font-display text-4xl font-black">{streak}</p>
          <p className="text-[11px] text-muted-foreground">consistent weeks</p>
        </div>
        <AdherenceCard percent={adherence} completed={completed} planned={planned} />
      </div>

      <div className="mt-3 rounded-2xl border border-border/60 bg-surface/60 p-4 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Droplet className="h-3.5 w-3.5 text-primary" /> Water today
            </div>
            <p className="mt-1 font-display text-2xl font-black">
              {waterToday} <span className="text-sm text-muted-foreground">/ {waterGoal} ml</span>
            </p>
          </div>
          <button
            onClick={addWater}
            disabled={saving}
            className="rounded-full gradient-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-glow disabled:opacity-60"
          >
            +250 ml
          </button>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full gradient-primary transition-all"
            style={{ width: `${waterPct}%` }}
          />
        </div>
      </div>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">
          <TrendingUp className="h-4 w-4" /> History
        </h2>
        {weekKeys.length === 0 ? (
          <p className="rounded-2xl border border-border/60 bg-surface/60 p-6 text-center text-xs text-muted-foreground">
            No history yet. Log your first session in chat.
          </p>
        ) : (
          <ul className="space-y-2">
            {weekKeys.map((k) => {
              const p = plannedByWeek[k] ?? 0;
              const c = completedByWeek[k] ?? 0;
              return (
                <li
                  key={k}
                  className="flex items-center justify-between rounded-xl border border-border/60 bg-surface/60 px-4 py-3"
                >
                  <span className="text-sm font-semibold">Week of {weekLabel(k)}</span>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-bold text-foreground">{c}</span> / {p} done
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function AdherenceCard({
  percent,
  completed,
  planned,
}: {
  percent: number;
  completed: number;
  planned: number;
}) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return (
    <div className="rounded-2xl border border-border/60 bg-surface/60 p-4 shadow-card">
      <p className="text-xs text-muted-foreground">Adherence</p>
      <div className="mt-2 flex items-center gap-3">
        <svg width="80" height="80" viewBox="0 0 80 80" className="shrink-0">
          <circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            className="text-surface-2"
          />
          <circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            stroke="url(#g)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            transform="rotate(-90 40 40)"
          />
          <defs>
            <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.87 0.19 130)" />
              <stop offset="100%" stopColor="oklch(0.78 0.18 165)" />
            </linearGradient>
          </defs>
          <text
            x="40"
            y="45"
            textAnchor="middle"
            className="fill-foreground font-display text-[16px] font-black"
          >
            {percent}%
          </text>
        </svg>
        <div className="text-[11px] text-muted-foreground">
          {completed} of {planned} this week
        </div>
      </div>
    </div>
  );
}
