import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge, statusLabel } from "@/components/site/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { rupiah } from "@/lib/slots";

export const Route = createFileRoute("/admin/")({ component: Bookings });
const STATUSES = ["Menunggu", "Dikonfirmasi", "Selesai", "Dibatalkan"] as const;

function Bookings() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("all");
  const { data = [] } = useQuery({ queryKey: ["admin-bookings", status], queryFn: async () => {
    let q = supabase.from("bookings").select("*, outlets(nama_outlet), services(nama_layanan), capsters(nama_capster)").order("tanggal_booking", { ascending: false }).order("jam_booking");
    if (status !== "all") q = q.eq("status", status);
    return (await q).data ?? [];
  } });
  const ids = [...new Set(data.map((b) => b.user_id))];
  const { data: profs = [] } = useQuery({ enabled: ids.length > 0, queryKey: ["profiles", ids], queryFn: async () => (await supabase.from("profiles").select("id,nama,no_hp").in("id", ids)).data ?? [] });
  const update = async (id: string, s: string) => {
    const { error } = await supabase.from("bookings").update({ status: s }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Status updated"); qc.invalidateQueries({ queryKey: ["admin-bookings"] }); }
  };
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl">Customer bookings</h2>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="all">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
        </select>
      </div>
      <div className="surface mt-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left">{["Date", "Customer", "Outlet", "Service", "Capster", "Total", "Status", "Update"].map((h) => <th key={h} className="eyebrow px-4 py-3 font-normal">{h}</th>)}</tr></thead>
          <tbody>
            {data.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">No bookings.</td></tr>}
            {data.map((b) => { const p = profs.find((x) => x.id === b.user_id); return (
              <tr key={b.id} className="border-b border-border/60 last:border-0">
                <td className="whitespace-nowrap px-4 py-3">{b.tanggal_booking}<br /><span className="text-muted-foreground">{b.jam_booking.slice(0, 5)}</span></td>
                <td className="px-4 py-3">{p?.nama ?? "—"}<br /><span className="text-xs text-muted-foreground">{p?.no_hp}</span>{b.catatan && <p className="text-xs text-muted-foreground">“{b.catatan}”</p>}</td>
                <td className="px-4 py-3">{b.outlets?.nama_outlet}</td><td className="px-4 py-3">{b.services?.nama_layanan}</td><td className="px-4 py-3">{b.capsters?.nama_capster}</td>
                <td className="px-4 py-3 text-gold">{rupiah(b.total_harga)}</td><td className="px-4 py-3"><StatusBadge s={b.status} /></td>
                <td className="px-4 py-3"><select value={b.status} onChange={(e) => update(b.id, e.target.value)} className="h-9 rounded-md border border-input bg-background px-2 text-xs">{STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}</select></td>
              </tr>); })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
