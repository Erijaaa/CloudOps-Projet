"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useList } from "@/lib/hooks";
import { APP_STATUSES, ENVIRONMENTS, type Application, type Server } from "@/lib/types";
import { Badge, btnDanger, btnPrimary, Card, ErrorBox, Field, inputCls, PageHeader, Pagination, Select, Table } from "@/components/ui";

export default function ApplicationsPage() {
  const { canWrite, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [environment, setEnvironment] = useState("");
  const { items, meta, loading, error, reload } = useList<Application>("/applications", { page, limit: 10, search, status, environment });
  const servers = useList<Server>("/servers", { limit: 100 });
  const serverName = (id: string) => servers.items.find((s) => s.id === id)?.name ?? id.slice(0, 8);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", version: "", environment: "DEV", serverId: "" });
  const [formError, setFormError] = useState("");

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      await api("/applications", { method: "POST", body: { ...form, name: form.name.trim(), version: form.version.trim() } });
      setForm({ name: "", version: "", environment: "DEV", serverId: "" });
      setOpen(false);
      reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function changeStatus(a: Application, next: string) {
    try {
      await api(`/applications/${a.id}`, { method: "PATCH", body: { status: next } });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  async function remove(a: Application) {
    if (!window.confirm(`Supprimer l'application « ${a.name} » ?`)) return;
    try {
      await api(`/applications/${a.id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="Applications"
        subtitle="Applications déployées sur vos serveurs"
        action={canWrite && <button className={btnPrimary} onClick={() => setOpen(!open)}>{open ? "Fermer" : "+ Ajouter une application"}</button>}
      />

      {open && (
        <Card className="mb-6">
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-4"><ErrorBox message={formError} /></div>
            <Field label="Nom"><input className={inputCls} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Version"><input className={inputCls} required placeholder="1.0.0" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} /></Field>
            <Field label="Environnement"><Select value={form.environment} onChange={(v) => setForm({ ...form, environment: v })} options={ENVIRONMENTS} /></Field>
            <Field label="Serveur">
              <select className={inputCls} required value={form.serverId} onChange={(e) => setForm({ ...form, serverId: e.target.value })}>
                <option value="">Choisir…</option>
                {servers.items.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-4"><button className={btnPrimary}>Créer l&apos;application</button></div>
          </form>
        </Card>
      )}

      <div className="mb-4 flex flex-wrap gap-3">
        <input className={`${inputCls} max-w-xs`} placeholder="Rechercher…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <div className="w-44"><Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={APP_STATUSES} placeholder="Tous les statuts" /></div>
        <div className="w-44"><Select value={environment} onChange={(v) => { setEnvironment(v); setPage(1); }} options={ENVIRONMENTS} placeholder="Tous les envs" /></div>
      </div>
      <ErrorBox message={error} />

      <Table head={["Application", "Version", "Environnement", "Serveur", "Statut", ""]} empty={items.length === 0} loading={loading}>
        {items.map((a) => (
          <tr key={a.id} className="hover:bg-[#f8f8ff]">
            <td className="px-5 py-4 font-medium">{a.name}</td>
            <td className="px-5 py-4 font-mono text-xs">{a.version}</td>
            <td className="px-5 py-4"><Badge value={a.environment} /></td>
            <td className="px-5 py-4">{serverName(a.serverId)}</td>
            <td className="px-5 py-4">
              {canWrite ? (
                <div className="w-36"><Select value={a.status} onChange={(v) => changeStatus(a, v)} options={APP_STATUSES} /></div>
              ) : <Badge value={a.status} />}
            </td>
            <td className="px-5 py-4 text-right">{isAdmin && <button className={btnDanger} onClick={() => remove(a)}>Supprimer</button>}</td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
