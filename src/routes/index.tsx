import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { rupiah } from "@/lib/slots";
import hero from "@/assets/hero-barbershop.jpg";
import work from "@/assets/barber-at-work.jpg";
import tools from "@/assets/grooming-tools.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OMNIQUE — Your Style. Your Time." },
      { name: "description", content: "Premium barber outlets. Choose your outlet, service and capster, and book online in seconds." },
      { property: "og:title", content: "OMNIQUE — Your Style. Your Time." },
      { property: "og:description", content: "Premium barber outlets with online appointment booking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: outlets = [] } = useQuery({ queryKey: ["outlets-public"], queryFn: async () => (await supabase.from("outlets").select("*").eq("status", "aktif").order("nama_outlet")).data ?? [] });
  const { data: services = [] } = useQuery({ queryKey: ["services"], queryFn: async () => (await supabase.from("services").select("*").order("harga")).data ?? [] });

  return (
    <main>
      <section className="relative min-h-[100svh] overflow-hidden">
        <img src={hero} alt="OMNIQUE barbershop interior with leather chairs" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 hero-fade" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-6 pb-20 pt-36">
          <p className="eyebrow">Premium Barber · Est. 2026</p>
          <h1 className="mt-5 max-w-4xl text-6xl leading-[0.95] md:text-8xl">
            Your Style. <span className="italic text-muted-foreground">Your Time.</span><br />Your <span className="text-gold">OMNIQUE.</span>
          </h1>
          <p className="mt-6 max-w-md text-muted-foreground">Precision cuts, classic shaves and quiet luxury — reserve your chair with the capster you trust, at the time that suits you.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button variant="gold" size="lg" asChild><Link to="/book">Book an Appointment <ArrowUpRight /></Link></Button>
            <Button variant="line" size="lg" asChild><Link to="/catalog">Explore Our Services</Link></Button>
          </div>
          <div className="mt-16 flex items-center justify-between border-t border-border pt-6 text-[0.7rem] uppercase tracking-[0.25em] text-muted-foreground">
            <span>{outlets.length} Outlets</span><span className="hidden md:inline">Precision · Craft · Ritual</span><span>{services.length} Services</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex items-end justify-between">
          <h2 className="text-4xl md:text-5xl">Signature Services</h2>
          <Link to="/catalog" className="eyebrow inline-flex items-center gap-2">View all <ArrowUpRight className="size-3" /></Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.slice(0, 4).map((s) => (
            <div key={s.id} className="surface group p-6 transition-colors hover:border-gold/50">
              <p className="eyebrow">{s.durasi_menit} min</p>
              <h3 className="mt-4 text-2xl">{s.nama_layanan}</h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{s.deskripsi}</p>
              <p className="mt-6 text-gold">{rupiah(s.harga)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <div className="surface grid overflow-hidden md:grid-cols-5">
          <div className="flex flex-col justify-center p-10 md:col-span-2">
            <p className="eyebrow">The Experience</p>
            <h2 className="mt-4 text-4xl">Beyond the<br />ordinary cut</h2>
            <p className="mt-4 text-sm text-muted-foreground">Every visit begins with a consultation and ends with a hot towel. Our capsters craft each detail by hand, built to last beyond the mirror.</p>
          </div>
          <img src={work} alt="Barber detailing a fade with a straight razor" loading="lazy" width={1280} height={960} className="h-80 w-full object-cover md:col-span-3 md:h-full" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <h2 className="text-4xl md:text-5xl">Our Outlets</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {outlets.map((o) => (
            <div key={o.id} className="surface p-6">
              <h3 className="text-2xl">{o.nama_outlet}</h3>
              <p className="mt-4 flex gap-2 text-sm text-muted-foreground"><MapPin className="size-4 shrink-0 text-gold" />{o.alamat}</p>
              <p className="mt-2 flex gap-2 text-sm text-muted-foreground"><Clock className="size-4 text-gold" />{o.jam_buka.slice(0, 5)} – {o.jam_tutup.slice(0, 5)}</p>
            </div>
          ))}
        </div>
        <div className="relative mt-16 overflow-hidden rounded-[var(--radius)]">
          <img src={tools} alt="Gold grooming tools on black slate" loading="lazy" width={1280} height={960} className="h-72 w-full object-cover opacity-70" />
          <div className="absolute inset-0 grid place-items-center text-center">
            <div className="glass rounded-[var(--radius)] px-10 py-8">
              <h2 className="text-4xl">Reserve your chair</h2>
              <Button variant="gold" className="mt-5" asChild><Link to="/book">Book now</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
