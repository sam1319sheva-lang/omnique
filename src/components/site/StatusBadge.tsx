import { cn } from "@/lib/utils";
const map: Record<string, string> = {
  Menunggu: "border-gold/50 text-gold", Dikonfirmasi: "border-foreground/40 text-foreground",
  Selesai: "border-muted-foreground/40 text-muted-foreground", Dibatalkan: "border-destructive/50 text-destructive",
};
export const statusLabel: Record<string, string> = { Menunggu: "Pending", Dikonfirmasi: "Confirmed", Selesai: "Completed", Dibatalkan: "Cancelled" };
export function StatusBadge({ s }: { s: string }) {
  return <span className={cn("inline-block border px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.18em]", map[s])}>{statusLabel[s] ?? s}</span>;
}
