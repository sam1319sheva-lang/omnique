import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";

export interface Field { key: string; label: string; type?: "text" | "number" | "time" | "date" | "select" | "bool"; options?: { value: string; label: string }[]; optional?: boolean; render?: (v: unknown) => string }
type Row = Record<string, any> & { id: string };

export function Crud({ table, title, fields, filter, orderBy, defaults = {}, select = "*", enrich }: { select?: string; enrich?: (rows: Row[]) => Promise<Row[]>; table: "outlets" | "services" | "capsters" | "capster_schedules"; title: string; fields: Field[]; filter?: [string, string]; orderBy: string; defaults?: Record<string, unknown> }) {
  const qc = useQueryClient();
  const key = ["admin", table, filter?.[1]];
  const { data = [] } = useQuery({ queryKey: key, queryFn: async () => {
    let q = supabase.from(table).select(select).order(orderBy);
    if (filter) q = q.eq(filter[0], filter[1]);
    const { data, error } = await q; if (error) throw error; const rows = data as unknown as Row[]; return enrich ? enrich(rows) : rows;
  } });
  const [edit, setEdit] = useState<Record<string, any> | null>(null);

  const save = async () => {
    if (!edit) return;
    for (const f of fields) if (!f.optional && f.type !== "bool" && (edit[f.key] === undefined || String(edit[f.key]).trim() === "")) { toast.error(`${f.label} is required`); return; }
    const payload: Record<string, any> = { ...defaults };
    for (const f of fields) payload[f.key] = f.type === "number" ? Number(edit[f.key]) : f.type === "bool" ? !!edit[f.key] : (String(edit[f.key] ?? "").trim() || null);
    const { error } = edit["id"] ? await supabase.from(table).update(payload as never).eq("id", edit["id"]) : await supabase.from(table).insert(payload as never);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved"); setEdit(null); qc.invalidateQueries({ queryKey: ["admin", table] }); qc.invalidateQueries({ queryKey: [table] });
  };
  const del = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) toast.error(error.message.includes("foreign key") ? "Cannot delete: it is used by existing bookings. Set it inactive instead." : error.message);
    else qc.invalidateQueries({ queryKey: ["admin", table] });
  };
  const show = (f: Field, v: unknown) => f.render ? f.render(v) : f.type === "bool" ? (v ? "Yes" : "No") : f.type === "select" ? f.options?.find((o) => o.value === v)?.label ?? String(v ?? "") : f.type === "time" ? String(v ?? "").slice(0, 5) : String(v ?? "—");

  return (
    <section>
      <div className="flex items-center justify-between"><h2 className="text-3xl">{title}</h2>
        <Button variant="gold" size="sm" onClick={() => setEdit(Object.fromEntries(fields.map((f) => [f.key, f.type === "select" ? f.options?.[0]?.value : f.type === "bool" ? true : ""])))}><Plus /> Add</Button></div>
      <div className="surface mt-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left">{fields.map((f) => <th key={f.key} className="eyebrow px-4 py-3 font-normal">{f.label}</th>)}<th /></tr></thead>
          <tbody>
            {data.length === 0 && <tr><td colSpan={fields.length + 1} className="px-4 py-8 text-center text-muted-foreground">Nothing here yet.</td></tr>}
            {data.map((r) => (
              <tr key={r.id} className="border-b border-border/60 last:border-0">
                {fields.map((f) => <td key={f.key} className="px-4 py-3">{show(f, r[f.key])}</td>)}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => setEdit({ ...r })}><Pencil /></Button>
                  <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => del(r.id)}><Trash2 /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-serif text-2xl">{edit?.["id"] ? "Edit" : "Add"} {title.toLowerCase()}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {edit && fields.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label>{f.label}{f.optional && <span className="text-muted-foreground"> (optional)</span>}</Label>
                {f.type === "select" ? (
                  <select value={edit[f.key] ?? ""} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === "bool" ? (
                  <input type="checkbox" checked={!!edit[f.key]} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.checked })} className="size-4 accent-[var(--gold)]" />
                ) : (
                  <Input type={f.type ?? "text"} value={f.type === "time" ? String(edit[f.key] ?? "").slice(0, 5) : edit[f.key] ?? ""} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                )}
              </div>
            ))}
            <Button variant="gold" className="w-full" onClick={save}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
