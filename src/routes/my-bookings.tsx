import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Guard } from "@/components/site/Guard";
import { PageShell } from "@/components/site/Header";
import { StatusBadge } from "@/components/site/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { rupiah } from "@/lib/slots";

export const Route = createFileRoute("/my-bookings")({
  ssr: false,
  head: () => ({ meta: [
    { title: "My Bookings — OMNIQUE" }, { name: "description", content: "View and manage your OMNIQUE appointments." },
    { property: "og:title", content: "My Bookings — OMNIQUE" }, { property: "og:description", content: "Your OMNIQUE appointments." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <Guard role="customer"><Mine /></Guard>,
});

function Mine() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["my-bookings", session?.user.id],
    queryFn: async () => (await supabase.from("bookings").select("*, outlets(nama_outlet), services(nama_layanan,durasi_menit), capsters(nama_capster)").eq("user_id", session!.user.id).order("tanggal_booking", { ascending: false }).order("jam_booking", { ascending: false })).data ?? [],
  });
  const cancel = async (id: string) => {
    const { error } = await supabase.from("bookings").update({ status: "Dibatalkan" }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Booking cancelled"); qc.invalidateQueries({ queryKey: ["my-bookings"] }); }
  };
  return (
    <PageShell eyebrow="Account" title="My Bookings">
      {isLoading ? <p className="text-muted-foreground">Loading…</p> : data.length === 0 ? (
        <div className="surface p-10 text-center"><p className="text-muted-foreground">You have no bookings yet.</p><Button variant="gold" className="mt-5" asChild><Link to="/book">Book an Appointment</Link></Button></div>
      ) : (
        <div className="grid gap-4">
          {data.map((b) => (
            <div key={b.id} className="surface flex flex-wrap items-center justify-between gap-6 p-6">
              <div>
                <div className="flex items-center gap-3"><h3 className="text-2xl">{b.services?.nama_layanan}</h3><StatusBadge s={b.status} /></div>
                <p className="mt-2 text-sm text-muted-foreground">{b.outlets?.nama_outlet} · with {b.capsters?.nama_capster}</p>
                <p className="mt-1 text-sm">{b.tanggal_booking} · {b.jam_booking.slice(0, 5)} <span className="text-muted-foreground">({b.services?.durasi_menit} min)</span></p>
                {b.catatan && <p className="mt-1 text-xs text-muted-foreground">Note: {b.catatan}</p>}
                <p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">#{b.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-gold">{rupiah(b.total_harga)}</span>
                {(b.status === "Menunggu" || b.status === "Dikonfirmasi") && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="line" size="sm">Cancel</Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Cancel this booking?</AlertDialogTitle><AlertDialogDescription>Your time slot will be released for other customers.</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction onClick={() => cancel(b.id)}>Cancel booking</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
