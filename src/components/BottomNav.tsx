import { Link, useRouterState } from "@tanstack/react-router";
import { MessageSquare, CalendarDays, TrendingUp, Settings } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const tabs: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/chat", label: "Chat", icon: MessageSquare },
  { to: "/plan", label: "Plan", icon: CalendarDays },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto grid max-w-md grid-cols-4 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {tabs.map((t) => {
          const active = pathname === t.to || (t.to === "/chat" && pathname === "/");
          const Icon = t.icon;
          return (
            <Link
              key={t.to}
              to={t.to}
              className="flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-medium transition-colors"
            >
              <span
                className={`grid h-9 w-14 place-items-center rounded-full transition-all ${
                  active
                    ? "gradient-primary text-primary-foreground shadow-glow"
                    : "text-muted-foreground"
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
              </span>
              <span className={active ? "text-foreground" : "text-muted-foreground"}>
                {t.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
