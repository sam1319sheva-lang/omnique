import { createFileRoute } from "@tanstack/react-router";
import { Crud } from "@/components/site/Crud";
export const Route = createFileRoute("/admin/outlets")({ component: () => (
  <Crud table="outlets" title="Outlets" orderBy="nama_outlet" fields={[
    { key: "nama_outlet", label: "Name" }, { key: "alamat", label: "Address" }, { key: "no_telp", label: "Phone" },
    { key: "jam_buka", label: "Opens", type: "time" }, { key: "jam_tutup", label: "Closes", type: "time" },
    { key: "status", label: "Status", type: "select", options: [{ value: "aktif", label: "Active" }, { value: "nonaktif", label: "Inactive" }] },
  ]} />
) });
