import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full gradient-primary" />
      </div>
    );
  }
  if (!session) return <Navigate to="/auth" replace />;
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col pb-24">
      <Outlet />
      <BottomNav />
    </div>
  );
}
