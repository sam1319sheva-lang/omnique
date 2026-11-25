import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Clock, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/Header";
import { supabase } from "@/integrations/supabase/client";
import { rupiah } from "@/lib/slots";

export const Route = createFileRoute("/catalog")({
  head: () => ({ meta: [
    { title: "Outlets & Services — OMNIQUE" }, { name: "description", content: "Browse OMNIQUE barber outlets, opening hours and our full service menu with prices." },
    { property: "og:title", content: "Outlets & Services — OMNIQUE" }, { property: "og:description", content: "OMNIQUE outlets and service menu." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Catalog,
});

function Catalog() {
  const { data: outlets = [] } = useQuery({ queryKey: ["outlets-public"], queryFn: async () => (await supabase.from("outlets").select("*").eq("status", "aktif").order("nama_outlet")).data ?? [] });
  const { data: services = [] } = useQuery({ queryKey: ["services"], queryFn: async () => (await supabase.from("services").select("*").order("harga")).data ?? [] });
  return (
    <PageShell eyebrow="Catalog" title="Outlets & Services">
      <h2 className="text-3xl">Outlets</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {outlets.map((o) => (
          <div key={o.id} className="surface p-6">
            <h3 className="text-2xl">{o.nama_outlet}</h3>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p className="flex gap-2"><MapPin className="size-4 shrink-0 text-gold" />{o.alamat}</p>
              <p className="flex gap-2"><Phone className="size-4 text-gold" />{o.no_telp}</p>
              <p className="flex gap-2"><Clock className="size-4 text-gold" />{o.jam_buka.slice(0, 5)} – {o.jam_tutup.slice(0, 5)}</p>
            </div>
          </div>
        ))}
      </div>
      <h2 className="mt-16 text-3xl">Services</h2>
      <div className="mt-6 divide-y divide-border border-y border-border">
        {services.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 py-6">
            <div><h3 className="text-2xl">{s.nama_layanan}</h3><p className="text-sm text-muted-foreground">{s.deskripsi}</p></div>
            <div className="flex items-center gap-8"><span className="eyebrow">{s.durasi_menit} min</span><span className="text-gold text-lg">{rupiah(s.harga)}</span></div>
          </div>
        ))}
      </div>
      <Button variant="gold" size="lg" className="mt-10" asChild><Link to="/book">Book an Appointment</Link></Button>
    </PageShell>
  );
}
