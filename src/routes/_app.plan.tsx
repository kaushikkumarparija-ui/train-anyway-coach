import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SessionCard } from "@/components/SessionCard";
import { CalendarDays } from "lucide-react";
import type { SessionCard as SessionCardType } from "@/lib/webhook";

export const Route = createFileRoute("/_app/plan")({
  head: () => ({ meta: [{ title: "Plan — TrainAnyway" }] }),
  component: PlanPage,
});

// DB shape (our Supabase schema): exercises are stored as ids + sets/reps;
// names/thumbnails come from the exercises library table.
type ExerciseRef = { id: string; sets?: number; reps?: string | number };
type DbSession = {
  id: string;
  scheduled_date: string;
  title: string;
  duration_min: number;
  intensity: string;
  status: string | null;
  rpe: string | null;
  exercise_ids: ExerciseRef[] | null;
  fallback: { duration_min?: number; exercises?: ExerciseRef[] } | null;
};
type Session = {
  id: string;
  date: string;
  title: string;
  duration_min: number;
  intensity: string;
  status: string | null;
  rpe: string | null;
  exercises: SessionCardType["exercises"];
  short_version: { duration_min?: number; exercises?: SessionCardType["exercises"] };
};

function startOfWeek(d: Date) {
  const day = (d.getDay() + 6) % 7; // Monday=0
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  s.setDate(s.getDate() - day);
  return s;
}
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function PlanPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showShort, setShowShort] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user) return;
    const start = startOfWeek(new Date());
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    (async () => {
      const [{ data: rows }, { data: lib }] = await Promise.all([
        supabase
          .from("sessions")
          .select("*")
          .eq("user_id", user.id)
          .gte("scheduled_date", start.toISOString().slice(0, 10))
          .lt("scheduled_date", end.toISOString().slice(0, 10))
          .order("scheduled_date", { ascending: true }),
        supabase.from("exercises").select("id,name,image_url"),
      ]);
      const byId = new Map(
        ((lib ?? []) as { id: string; name: string | null; image_url: string | null }[]).map(
          (e) => [e.id, e],
        ),
      );
      const toDisplay = (refs: ExerciseRef[] | null | undefined) =>
        (refs ?? []).map((r) => ({
          name: byId.get(r.id)?.name ?? r.id,
          detail: r.sets ? `${r.sets} × ${r.reps ?? ""}`.trim() : undefined,
          thumbnail: byId.get(r.id)?.image_url ?? undefined,
        }));
      setSessions(
        (((rows ?? []) as unknown) as DbSession[]).map((s) => ({
          id: s.id,
          date: s.scheduled_date,
          title: s.title,
          duration_min: s.duration_min,
          intensity: s.intensity,
          status: s.status,
          rpe: s.rpe,
          exercises: toDisplay(s.exercise_ids),
          short_version: {
            duration_min: s.fallback?.duration_min ?? 10,
            exercises: s.fallback?.exercises?.length ? toDisplay(s.fallback.exercises) : undefined,
          },
        })),
      );
    })();
  }, [user]);

  return (
    <div className="flex-1 px-4 pb-8 pt-6">
      <header className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          This week
        </p>
        <h1 className="mt-1 font-display text-3xl font-black">Your plan</h1>
      </header>

      {sessions.length === 0 ? (
        <EmptyPlan />
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const day = DAYS[(new Date(s.date + "T00:00:00").getDay() + 6) % 7];
            const short = showShort[s.id];
            const displayExercises = short
              ? (s.short_version?.exercises ?? s.exercises)
              : s.exercises;
            const displayDuration = short
              ? (s.short_version?.duration_min ?? 10)
              : s.duration_min;

            return (
              <div
                key={s.id}
                className="overflow-hidden rounded-2xl border border-border/60 bg-surface/60 shadow-card"
              >
                <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
                      {day}
                    </p>
                    <p className="font-display text-lg font-bold leading-tight">{s.title}</p>
                  </div>
                  <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {s.intensity}
                  </span>
                </div>
                <div className="px-4 pb-4 pt-3">
                  <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{displayDuration} min</span>
                    {s.short_version?.exercises && (
                      <button
                        onClick={() =>
                          setShowShort((v) => ({ ...v, [s.id]: !v[s.id] }))
                        }
                        className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-bold text-primary"
                      >
                        {short ? "Full version" : "10-min version"}
                      </button>
                    )}
                  </div>
                  <ul className="mb-3 space-y-1.5">
                    {(displayExercises ?? []).map((ex, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2.5 rounded-lg bg-surface-2/40 p-2"
                      >
                        {ex.thumbnail ? (
                          <img
                            src={ex.thumbnail}
                            alt=""
                            className="h-9 w-9 shrink-0 rounded-md object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary/15 text-xs font-bold text-primary">
                            {i + 1}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold">{ex.name}</p>
                          {ex.detail && (
                            <p className="text-[10px] text-muted-foreground">{ex.detail}</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                  <SessionCard
                    card={{
                      id: s.id,
                      title: s.title,
                      duration_min: s.duration_min,
                      intensity: s.intensity,
                    }}
                    userId={user!.id}
                    sessionId={s.id}
                    initialStatus={
                      s.status && s.status !== "planned" ? (s.status as "done" | "partial" | "skipped") : null
                    }
                    initialRpe={(s.rpe as "too_easy" | "just_right" | "too_hard" | null) ?? null}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyPlan() {
  return (
    <div className="mx-auto mt-16 max-w-[280px] text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-surface-2">
        <CalendarDays className="h-7 w-7 text-primary" />
      </div>
      <p className="mt-4 font-display text-lg font-bold">No plan yet</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Ask your coach in the chat to build your week.
      </p>
    </div>
  );
}
