import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Guard } from "@/components/site/Guard";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Admin Dashboard — OMNIQUE" }, { name: "description", content: "Manage OMNIQUE bookings, outlets, services, capsters and schedules." },
    { property: "og:title", content: "Admin — OMNIQUE" }, { property: "og:description", content: "OMNIQUE admin dashboard." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: AdminLayout,
});

const tab = "pb-3 text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground border-b border-transparent hover:text-foreground whitespace-nowrap";
function AdminLayout() {
  return (
    <Guard role="admin">
      <main className="mx-auto max-w-7xl px-6 pt-36">
        <p className="eyebrow">Admin / Owner</p>
        <h1 className="mt-3 text-5xl">Dashboard</h1>
        <nav className="mt-10 flex gap-8 overflow-x-auto border-b border-border">
          {([["/admin", "Bookings"], ["/admin/outlets", "Outlets"], ["/admin/services", "Services"], ["/admin/capsters", "Capsters & Schedules"]] as const).map(([to, l]) => (
            <Link key={to} to={to} className={tab} activeOptions={{ exact: true }} activeProps={{ className: "text-gold border-gold" }}>{l}</Link>
          ))}
        </nav>
        <div className="mt-10"><Outlet /></div>
      </main>
    </Guard>
  );
}
