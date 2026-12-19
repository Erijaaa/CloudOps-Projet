"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useList } from "@/lib/hooks";
import { SERVER_STATUSES, type Server } from "@/lib/types";
import { Badge, btnDanger, btnGhost, btnPrimary, Card, ErrorBox, Field, inputCls, PageHeader, Pagination, Select, Table } from "@/components/ui";

const EMPTY = { name: "", provider: "", region: "", cpuCores: "2", ramGb: "4", storageGb: "50", ipAddress: "" };

export default function ServersPage() {
  const { canWrite, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const { items, meta, loading, error, reload } = useList<Server>("/servers", { page, limit: 10, search, status });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      await api("/servers", {
        method: "POST",
        body: {
          name: form.name.trim(), provider: form.provider.trim(), region: form.region.trim(), ipAddress: form.ipAddress.trim(),
          cpuCores: Number(form.cpuCores), ramGb: Number(form.ramGb), storageGb: Number(form.storageGb),
        },
      });
      setForm(EMPTY);
      setOpen(false);
      reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function remove(s: Server) {
    if (!window.confirm(`Supprimer le serveur « ${s.name} » ?`)) return;
    try {
      await api(`/servers/${s.id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageHeader
        title="Serveurs"
        subtitle="Serveurs VPS / VM"
        action={canWrite && <button className={btnPrimary} onClick={() => setOpen(!open)}>{open ? "Fermer" : "+ Ajouter un serveur"}</button>}
      />

      {open && (
        <Card className="mb-6">
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-3">
            <ErrorBox message={formError} />
            <Field label="Nom"><input className={inputCls} required value={form.name} onChange={set("name")} /></Field>
            <Field label="Fournisseur"><input className={inputCls} required placeholder="AWS, OVH…" value={form.provider} onChange={set("provider")} /></Field>
            <Field label="Région"><input className={inputCls} required placeholder="eu-west-3" value={form.region} onChange={set("region")} /></Field>
            <Field label="Adresse IP"><input className={inputCls} required placeholder="10.0.0.12" value={form.ipAddress} onChange={set("ipAddress")} /></Field>
            <Field label="CPU (cœurs)"><input className={inputCls} type="number" min={1} required value={form.cpuCores} onChange={set("cpuCores")} /></Field>
            <Field label="RAM (Go)"><input className={inputCls} type="number" min={1} required value={form.ramGb} onChange={set("ramGb")} /></Field>
            <Field label="Stockage (Go)"><input className={inputCls} type="number" min={1} required value={form.storageGb} onChange={set("storageGb")} /></Field>
            <div className="flex items-end"><button className={btnPrimary}>Créer le serveur</button></div>
          </form>
        </Card>
      )}

      <div className="mb-4 flex flex-wrap gap-3">
        <input className={`${inputCls} max-w-xs`} placeholder="Rechercher…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <div className="w-48">
          <Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={SERVER_STATUSES} placeholder="Tous les statuts" />
        </div>
      </div>
      <ErrorBox message={error} />

      <Table head={["Nom", "Fournisseur / région", "Ressources", "IP", "Statut", ""]} empty={items.length === 0} loading={loading}>
        {items.map((s) => (
          <tr key={s.id} className="hover:bg-slate-50">
            <td className="px-4 py-3 font-medium"><Link href={`/servers/${s.id}`} className="text-blue-600 hover:underline">{s.name}</Link></td>
            <td className="px-4 py-3">{s.provider} · {s.region}</td>
            <td className="px-4 py-3 text-slate-600">{s.cpuCores} vCPU · {s.ramGb} Go · {s.storageGb} Go</td>
            <td className="px-4 py-3 font-mono text-xs">{s.ipAddress}</td>
            <td className="px-4 py-3"><Badge value={s.status} /></td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-2">
                <Link href={`/servers/${s.id}`} className={btnGhost}>Détails</Link>
                {isAdmin && <button className={btnDanger} onClick={() => remove(s)}>Supprimer</button>}
              </div>
            </td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
