import { Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";

export function Guard({ role, children }: { role: "admin" | "customer" | "any"; children: ReactNode }) {
  const { session, role: r, loading } = useAuth();
  if (loading) return <div className="min-h-[60vh] grid place-items-center text-muted-foreground">Loading…</div>;
  if (!session) return <Navigate to="/login" />;
  if (role === "admin" && r !== "admin") return <Navigate to="/" />;
  if (role === "customer" && r === "admin") return <Navigate to="/admin" />;
  return <>{children}</>;
}
