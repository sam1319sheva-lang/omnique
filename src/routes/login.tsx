import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AuthCard } from "./register";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Login — OMNIQUE" }, { name: "description", content: "Sign in to manage your OMNIQUE appointments." },
    { property: "og:title", content: "Login — OMNIQUE" }, { property: "og:description", content: "Sign in to OMNIQUE." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Login,
});

function Login() {
  const { session, role, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && session && role) navigate({ to: role === "admin" ? "/admin" : "/my-bookings", replace: true });
  }, [loading, session, role, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) { setErr("Email and password are required"); return; }
    setBusy(true); setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setErr(error.message === "Invalid login credentials" ? "Incorrect email or password" : error.message);
  };
  return (
    <AuthCard eyebrow="Welcome back" title="Sign in">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 bg-transparent" /></div>
        <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 bg-transparent" /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <Button variant="gold" size="lg" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Login"}</Button>
        <p className="text-center text-sm text-muted-foreground">New here? <Link to="/register" className="text-gold">Create an account</Link></p>
      </form>
    </AuthCard>
  );
}
