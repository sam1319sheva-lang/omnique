import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "Register — OMNIQUE" }, { name: "description", content: "Create your OMNIQUE account to book appointments." },
    { property: "og:title", content: "Register — OMNIQUE" }, { property: "og:description", content: "Create your OMNIQUE account." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Register,
});

const schema = z.object({
  nama: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  no_hp: z.string().trim().regex(/^(\+62|0)8\d{7,12}$/, "Enter a valid phone number, e.g. 081234567890"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export function AuthCard({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center px-6 pt-28 pb-10">
      <div className="glass w-full max-w-md rounded-[var(--radius)] p-8 md:p-10">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 text-4xl">{title}</h1>
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}

function Register() {
  const [f, setF] = useState({ nama: "", email: "", no_hp: "", password: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]))); return; }
    setErr({}); setBusy(true);
    const { data: taken } = await supabase.rpc("is_contact_taken", { _email: r.data.email, _phone: r.data.no_hp });
    if (taken) { setBusy(false); setErr(taken === "email" ? { email: "This email is already registered" } : { no_hp: "This phone number is already registered" }); return; }
    const { error } = await supabase.auth.signUp({ email: r.data.email, password: r.data.password,
      options: { emailRedirectTo: window.location.origin, data: { nama: r.data.nama, no_hp: r.data.no_hp } } });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setDone(true); toast.success("Registration successful");
  };

  if (done) return <AuthCard eyebrow="Almost there" title="Check your email"><p className="text-muted-foreground">We sent a confirmation link to <span className="text-foreground">{f.email}</span>. Confirm it, then sign in.</p><Button variant="gold" className="mt-6 w-full" asChild><Link to="/login">Go to login</Link></Button></AuthCard>;

  const field = (k: keyof typeof f, label: string, type = "text") => (
    <div className="space-y-2">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="h-11 bg-transparent" />
      {err[k] && <p className="text-xs text-destructive">{err[k]}</p>}
    </div>
  );
  return (
    <AuthCard eyebrow="Join OMNIQUE" title="Create account">
      <form onSubmit={submit} className="space-y-5" noValidate>
        {field("nama", "Full name")}{field("email", "Email", "email")}{field("no_hp", "Phone number", "tel")}{field("password", "Password", "password")}
        <Button variant="gold" size="lg" className="w-full" disabled={busy}>{busy ? "Creating…" : "Register"}</Button>
        <p className="text-center text-sm text-muted-foreground">Already a member? <Link to="/login" className="text-gold">Login</Link></p>
      </form>
    </AuthCard>
  );
}
