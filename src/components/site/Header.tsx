import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

const nav = "text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors";

export function Header() {
  const { session, role, name, signOut } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const out = async () => { await qc.cancelQueries(); qc.clear(); await signOut(); navigate({ to: "/login", replace: true }); };
  return (
    <header className="absolute inset-x-0 top-0 z-30 border-b border-border/60">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="font-serif text-2xl tracking-[0.25em]">OMNIQUE<span className="text-gold">.</span></Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/" className={nav} activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>Home</Link>
          <Link to="/catalog" className={nav} activeProps={{ className: "text-foreground" }}>Outlets & Services</Link>
          {role === "customer" && <><Link to="/book" className={nav} activeProps={{ className: "text-foreground" }}>Book</Link>
            <Link to="/my-bookings" className={nav} activeProps={{ className: "text-foreground" }}>My Bookings</Link></>}
          {role === "admin" && <Link to="/admin" className={nav} activeProps={{ className: "text-foreground" }}>Dashboard</Link>}
        </nav>
        <div className="flex items-center gap-3">
          {session ? (<>
            <span className="hidden text-xs text-muted-foreground lg:inline">{name}</span>
            <Button variant="line" size="sm" onClick={out}>Sign out</Button>
          </>) : (<>
            <Link to="/login" className={nav}>Login</Link>
            <Button variant="gold" size="sm" asChild><Link to="/register">Register</Link></Button>
          </>)}
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto px-6 pb-3 md:hidden">
        <Link to="/catalog" className={nav}>Catalog</Link>
        {role === "customer" && <><Link to="/book" className={nav}>Book</Link><Link to="/my-bookings" className={nav}>Bookings</Link></>}
        {role === "admin" && <Link to="/admin" className={nav}>Dashboard</Link>}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl tracking-[0.25em]">OMNIQUE<span className="text-gold">.</span></p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">Premium grooming, booked in seconds. Precision cuts and classic shaves across our outlets.</p>
        </div>
        <div className="text-sm text-muted-foreground space-y-2">
          <p className="eyebrow mb-3">Visit</p><p>Jakarta · Bandung · Bali</p><p>Open daily, 10:00 – 22:00</p>
        </div>
        <div className="text-sm text-muted-foreground space-y-2">
          <p className="eyebrow mb-3">Contact</p><p>hello@omnique.id</p><p>© {new Date().getFullYear()} OMNIQUE</p>
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-7xl px-6 pt-36">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 text-5xl md:text-6xl">{title}</h1>
      <div className="mt-12">{children}</div>
    </main>
  );
}
