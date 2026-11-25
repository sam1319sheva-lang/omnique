import { createFileRoute } from "@tanstack/react-router";
import { Crud } from "@/components/site/Crud";
import { rupiah } from "@/lib/slots";
export const Route = createFileRoute("/admin/services")({ component: () => (
  <Crud table="services" title="Services" orderBy="harga" fields={[
    { key: "nama_layanan", label: "Name" }, { key: "harga", label: "Price (Rp)", type: "number", render: (v) => rupiah(Number(v)) },
    { key: "durasi_menit", label: "Duration (min)", type: "number" }, { key: "deskripsi", label: "Description", optional: true },
  ]} />
) });
