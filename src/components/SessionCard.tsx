import { useState } from "react";
import { Clock, Flame, Check, CircleDot, X, ChevronDown } from "lucide-react";
import type { SessionCard as SessionCardType } from "@/lib/webhook";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Status = "done" | "partial" | "skipped";
type Rpe = "too_easy" | "just_right" | "too_hard";

type Props = {
  card: SessionCardType;
  userId: string;
  sessionId?: string; // optional DB id when card comes from sessions table
  initialStatus?: Status | null;
  initialRpe?: Rpe | null;
};

export function SessionCard({ card, userId, sessionId, initialStatus = null, initialRpe = null }: Props) {
  const [status, setStatus] = useState<Status | null>(initialStatus);
  const [rpe, setRpe] = useState<Rpe | null>(initialRpe);
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved] = useState(Boolean(initialStatus));
  const [saving, setSaving] = useState(false);

  async function save(nextStatus: Status, nextRpe: Rpe | null, nextNote: string) {
    // Logs live on the sessions row itself (status/rpe/note) — no separate log table.
    const id = sessionId ?? card.id;
    if (!id) {
      toast.error("This card isn't linked to a session yet");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("sessions")
      .update({
        status: nextStatus,
        rpe: nextRpe,
        note: nextNote || null,
        completed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", userId);
    setSaving(false);
    if (error) {
      toast.error("Couldn't save log");
      return;
    }
    setSaved(true);
    toast.success("Logged ✓");
  }

  function pick(s: Status) {
    setStatus(s);
    if (s === "skipped") save(s, null, "");
  }

  function pickRpe(r: Rpe) {
    setRpe(r);
    if (status) save(status, r, note);
  }

  const statusBtn = (s: Status, label: string, Icon: typeof Check) => {
    const active = status === s;
    const tone =
      s === "done"
        ? "bg-primary text-primary-foreground"
        : s === "partial"
          ? "bg-warning text-warning-foreground"
          : "bg-destructive/90 text-destructive-foreground";
    return (
      <button
        onClick={() => pick(s)}
        disabled={saved}
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-all disabled:opacity-60 ${
          active ? tone : "bg-surface-2 text-foreground hover:bg-surface-2/70"
        }`}
      >
        <Icon className="h-3.5 w-3.5" />
        {label}
      </button>
    );
  };

  const rpeBtn = (r: Rpe, label: string) => (
    <button
      onClick={() => pickRpe(r)}
      disabled={saved}
      className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-all disabled:opacity-60 ${
        rpe === r
          ? "bg-primary text-primary-foreground"
          : "bg-surface-2 text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mt-2 overflow-hidden rounded-2xl border border-border/70 bg-surface/80 shadow-card">
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold">{card.title}</p>
            <div className="mt-1 flex items-center gap-3 text-[11px] text-muted-foreground">
              {card.duration_min != null && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {card.duration_min} min
                </span>
              )}
              {card.intensity && (
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3 w-3" /> {card.intensity}
                </span>
              )}
            </div>
          </div>
        </div>

        {card.exercises && card.exercises.length > 0 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 flex w-full items-center justify-between rounded-lg bg-surface-2/60 px-3 py-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <span>{card.exercises.length} exercises</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        )}
        {expanded && card.exercises && (
          <ul className="mt-2 space-y-1.5">
            {card.exercises.map((ex, i) => (
              <li
                key={i}
                className="flex items-center gap-2 rounded-lg bg-surface-2/40 px-3 py-1.5 text-xs"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-primary/15 text-[10px] font-bold text-primary">
                  {i + 1}
                </span>
                <span className="flex-1 truncate">{ex.name}</span>
                {ex.detail && (
                  <span className="text-muted-foreground">{ex.detail}</span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex gap-1.5">
          {statusBtn("done", "Done", Check)}
          {statusBtn("partial", "Partial", CircleDot)}
          {statusBtn("skipped", "Skip", X)}
        </div>

        {status && status !== "skipped" && !saved && (
          <div className="mt-3 space-y-2 border-t border-border/60 pt-3">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              How did it feel?
            </p>
            <div className="flex gap-1.5">
              {rpeBtn("too_easy", "Too easy")}
              {rpeBtn("just_right", "Just right")}
              {rpeBtn("too_hard", "Too hard")}
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (optional)"
              rows={2}
              className="w-full resize-none rounded-lg bg-surface-2/60 px-3 py-2 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/60"
            />
          </div>
        )}
        {saved && (
          <p className="mt-2 text-center text-[11px] text-primary">
            Logged {status}
            {rpe ? ` · ${rpe.replace("_", " ")}` : ""}
          </p>
        )}
        {saving && <p className="mt-2 text-center text-[11px] text-muted-foreground">Saving…</p>}
      </div>
    </div>
  );
}
