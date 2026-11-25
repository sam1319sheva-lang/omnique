import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Guard } from "@/components/site/Guard";
import { PageShell } from "@/components/site/Header";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { availableSlots, rupiah, toMin } from "@/lib/slots";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/book")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Book an Appointment — OMNIQUE" }, { name: "description", content: "Choose outlet, service, capster and time for your OMNIQUE appointment." },
    { property: "og:title", content: "Book — OMNIQUE" }, { property: "og:description", content: "Book your OMNIQUE appointment." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <Guard role="customer"><Book /></Guard>,
});

const today = () => new Date().toLocaleDateString("en-CA");
const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={cn("surface p-5 text-left transition-colors hover:border-gold/60", active && "border-gold shadow-gold")}>{children}</button>;
}

function Book() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const [outlet, setOutlet] = useState(""); const [service, setService] = useState(""); const [capster, setCapster] = useState("");
  const [date, setDate] = useState(today()); const [time, setTime] = useState(""); const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false); const [done, setDone] = useState<null | { id: string }>(null);

  const { data: outlets = [] } = useQuery({ queryKey: ["outlets-public"], queryFn: async () => (await supabase.from("outlets").select("*").eq("status", "aktif").order("nama_outlet")).data ?? [] });
  const { data: services = [] } = useQuery({ queryKey: ["services"], queryFn: async () => (await supabase.from("services").select("*").order("harga")).data ?? [] });
  const { data: capsters = [] } = useQuery({ enabled: !!outlet, queryKey: ["capsters", outlet], queryFn: async () => (await supabase.from("capsters").select("id,nama_capster,outlet_id,status").eq("outlet_id", outlet).eq("status", "aktif")).data ?? [] });
  const svc = services.find((s) => s.id === service);
  const { data: slots = [], isFetching } = useQuery({
    enabled: !!capster && !!svc && !!date, queryKey: ["slots", capster, date, service],
    queryFn: async () => {
      const [{ data: sched }, { data: taken }] = await Promise.all([
        supabase.from("capster_schedules").select("jam_mulai,jam_selesai").eq("capster_id", capster).eq("tanggal", date).eq("tersedia", true),
        supabase.rpc("taken_slots", { _capster: capster, _date: date }),
      ]);
      const now = new Date();
      const notBefore = date === today() ? now.getHours() * 60 + now.getMinutes() : -1;
      return availableSlots(sched ?? [], svc!.durasi_menit, (taken ?? []).map((t) => ({ jam: t.jam, durasi: t.durasi })), 30, notBefore);
    },
  });

  const confirm = async () => {
    if (!session || !svc) return;
    setBusy(true);
    const { data, error } = await supabase.from("bookings").insert({
      user_id: session.user.id, outlet_id: outlet, service_id: service, capster_id: capster,
      tanggal_booking: date, jam_booking: time, catatan: notes.trim().slice(0, 500) || null, total_harga: svc.harga,
    }).select("id").single();
    setBusy(false);
    if (error) { toast.error(error.message.includes("slot") || error.code === "23505" ? "That time was just taken — please choose another." : error.message); qc.invalidateQueries({ queryKey: ["slots"] }); setTime(""); return; }
    qc.invalidateQueries({ queryKey: ["my-bookings"] });
    setDone({ id: data.id });
  };

  if (done) {
    const o = outlets.find((x) => x.id === outlet); const c = capsters.find((x) => x.id === capster);
    return (
      <PageShell eyebrow="Booking received" title="You're booked in.">
        <div className="glass max-w-xl rounded-[var(--radius)] p-8">
          <CheckCircle2 className="size-8 text-gold" />
          <dl className="mt-6 grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-muted-foreground">Booking ID</dt><dd className="font-mono text-xs">{done.id.slice(0, 8).toUpperCase()}</dd>
            <dt className="text-muted-foreground">Outlet</dt><dd>{o?.nama_outlet}</dd>
            <dt className="text-muted-foreground">Service</dt><dd>{svc?.nama_layanan}</dd>
            <dt className="text-muted-foreground">Capster</dt><dd>{c?.nama_capster}</dd>
            <dt className="text-muted-foreground">Date & time</dt><dd>{date} · {time}</dd>
            <dt className="text-muted-foreground">Total</dt><dd className="text-gold">{rupiah(svc?.harga ?? 0)}</dd>
            <dt className="text-muted-foreground">Status</dt><dd>Waiting for confirmation</dd>
          </dl>
          <Button variant="gold" className="mt-8" asChild><Link to="/my-bookings">View my bookings</Link></Button>
        </div>
      </PageShell>
    );
  }

  const step = (n: number, t: string) => <h2 className="mb-5 mt-12 flex items-baseline gap-4 text-3xl first:mt-0"><span className="eyebrow">0{n}</span>{t}</h2>;
  return (
    <PageShell eyebrow="Reservation" title="Book an Appointment">
      <div className="grid gap-12 lg:grid-cols-[1fr_340px]">
        <div>
          {step(1, "Choose outlet")}
          <div className="grid gap-3 md:grid-cols-3">{outlets.map((o) => <Choice key={o.id} active={outlet === o.id} onClick={() => { setOutlet(o.id); setCapster(""); setTime(""); }}><p className="font-serif text-xl">{o.nama_outlet}</p><p className="mt-1 text-xs text-muted-foreground">{o.alamat}</p></Choice>)}</div>
          {step(2, "Choose service")}
          <div className="grid gap-3 md:grid-cols-2">{services.map((s) => <Choice key={s.id} active={service === s.id} onClick={() => { setService(s.id); setTime(""); }}><div className="flex justify-between"><p className="font-serif text-xl">{s.nama_layanan}</p><p className="text-gold text-sm">{rupiah(s.harga)}</p></div><p className="mt-1 text-xs text-muted-foreground">{s.durasi_menit} min</p></Choice>)}</div>
          {outlet && <>{step(3, "Choose capster")}
            {capsters.length === 0 ? <p className="text-muted-foreground">No capsters available at this outlet.</p> :
            <div className="grid gap-3 md:grid-cols-3">{capsters.map((c) => <Choice key={c.id} active={capster === c.id} onClick={() => { setCapster(c.id); setTime(""); }}><p className="font-serif text-xl">{c.nama_capster}</p></Choice>)}</div>}</>}
          {capster && service && <>{step(4, "Date & time")}
            <Input type="date" value={date} min={today()} max={addDays(30)} onChange={(e) => { setDate(e.target.value); setTime(""); }} className="h-11 max-w-xs bg-transparent" />
            <div className="mt-5 flex flex-wrap gap-2">
              {isFetching ? <p className="text-sm text-muted-foreground">Checking availability…</p> :
               slots.length === 0 ? <p className="text-sm text-muted-foreground">No available times on this date. Try another date or capster.</p> :
               slots.map((t) => <button key={t} type="button" onClick={() => setTime(t)} className={cn("border border-border px-4 py-2 text-sm transition-colors hover:border-gold", time === t && "border-gold bg-gold text-gold-foreground")}>{t}</button>)}
            </div>
            {step(5, "Notes (optional)")}
            <Textarea maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything your capster should know" className="bg-transparent" /></>}
        </div>
        <aside className="glass h-fit rounded-[var(--radius)] p-6 lg:sticky lg:top-28">
          <p className="eyebrow">Summary</p>
          <dl className="mt-5 space-y-3 text-sm">
            {[["Outlet", outlets.find((o) => o.id === outlet)?.nama_outlet], ["Service", svc?.nama_layanan], ["Capster", capsters.find((c) => c.id === capster)?.nama_capster], ["Date", date], ["Time", time && `${time} – ${time && svc ? `${String(Math.floor((toMin(time) + svc.durasi_menit) / 60)).padStart(2, "0")}:${String((toMin(time) + svc.durasi_menit) % 60).padStart(2, "0")}` : ""}`]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{v || "—"}</dd></div>
            ))}
            <div className="flex justify-between border-t border-border pt-3"><dt>Total</dt><dd className="text-gold">{svc ? rupiah(svc.harga) : "—"}</dd></div>
          </dl>
          <Button variant="gold" size="lg" className="mt-6 w-full" disabled={!time || busy} onClick={confirm}>{busy ? "Booking…" : "Confirm booking"}</Button>
        </aside>
      </div>
    </PageShell>
  );
}
