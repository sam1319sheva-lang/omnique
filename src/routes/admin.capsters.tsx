import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Crud } from "@/components/site/Crud";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/capsters")({ component: Capsters });

function Capsters() {
  const { data: outlets = [] } = useQuery({ queryKey: ["outlets-admin-opts"], queryFn: async () => (await supabase.from("outlets").select("id,nama_outlet").order("nama_outlet")).data ?? [] });
  const { data: capsters = [] } = useQuery({ queryKey: ["admin", "capsters", "opts"], queryFn: async () => (await supabase.from("capsters").select("id,nama_capster,outlet_id").order("nama_capster")).data ?? [] });
  const [sel, setSel] = useState("");
  const opts = outlets.map((o) => ({ value: o.id, label: o.nama_outlet }));
  return (
    <div className="space-y-16">
      {opts.length > 0 && <Crud table="capsters" title="Capsters" orderBy="nama_capster" select="id,outlet_id,nama_capster,status"
        enrich={async (rows) => { const { data } = await supabase.rpc("admin_capster_phones"); return rows.map((r) => ({ ...r, no_hp: data?.find((p) => p.id === r.id)?.no_hp ?? "" })); }} fields={[
        { key: "nama_capster", label: "Name" }, { key: "no_hp", label: "Phone" },
        { key: "outlet_id", label: "Outlet", type: "select", options: opts },
        { key: "status", label: "Status", type: "select", options: [{ value: "aktif", label: "Active" }, { value: "nonaktif", label: "Inactive" }] },
      ]} />}
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-4">
          <span className="eyebrow">Working schedule for</span>
          <select value={sel} onChange={(e) => setSel(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="">Select a capster</option>
            {capsters.map((c) => <option key={c.id} value={c.id}>{c.nama_capster} — {outlets.find((o) => o.id === c.outlet_id)?.nama_outlet}</option>)}
          </select>
        </div>
        {sel && <Crud key={sel} table="capster_schedules" title="Schedules" orderBy="tanggal" filter={["capster_id", sel]} defaults={{ capster_id: sel }} fields={[
          { key: "tanggal", label: "Date", type: "date" }, { key: "jam_mulai", label: "Start", type: "time" },
          { key: "jam_selesai", label: "End", type: "time" }, { key: "tersedia", label: "Available", type: "bool" },
        ]} />}
      </div>
    </div>
  );
}
