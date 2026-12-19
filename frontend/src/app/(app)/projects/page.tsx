"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, useList } from "@/lib/hooks";
import { ENVIRONMENTS, type Project } from "@/lib/types";
import { Badge, btnDanger, btnGhost, btnPrimary, Card, ErrorBox, Field, inputCls, PageHeader, Pagination, Select, Table } from "@/components/ui";

export default function ProjectsPage() {
  const { canWrite, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [environment, setEnvironment] = useState("");
  const { items, meta, loading, error, reload } = useList<Project>("/projects", { page, limit: 10, search, environment });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", environment: "DEV" });
  const [formError, setFormError] = useState("");

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      await api("/projects", {
        method: "POST",
        body: { name: form.name.trim(), environment: form.environment, ...(form.description.trim() && { description: form.description.trim() }) },
      });
      setForm({ name: "", description: "", environment: "DEV" });
      setOpen(false);
      reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function remove(p: Project) {
    if (!window.confirm(`Supprimer le projet « ${p.name} » ?`)) return;
    try {
      await api(`/projects/${p.id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="Projets"
        subtitle="Projets cloud et équipes affectées"
        action={canWrite && <button className={btnPrimary} onClick={() => setOpen(!open)}>{open ? "Fermer" : "+ Nouveau projet"}</button>}
      />

      {open && (
        <Card className="mb-6">
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3"><ErrorBox message={formError} /></div>
            <Field label="Nom (3 caractères minimum)"><input className={inputCls} required minLength={3} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Description"><input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <Field label="Environnement"><Select value={form.environment} onChange={(v) => setForm({ ...form, environment: v })} options={ENVIRONMENTS} /></Field>
            <div className="sm:col-span-3"><button className={btnPrimary}>Créer le projet</button></div>
          </form>
        </Card>
      )}

      <div className="mb-4 flex flex-wrap gap-3">
        <input className={`${inputCls} max-w-xs`} placeholder="Rechercher…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <div className="w-44"><Select value={environment} onChange={(v) => { setEnvironment(v); setPage(1); }} options={ENVIRONMENTS} placeholder="Tous les envs" /></div>
      </div>
      <ErrorBox message={error} />

      <Table head={["Projet", "Description", "Environnement", "Créé le", ""]} empty={items.length === 0} loading={loading}>
        {items.map((p) => (
          <tr key={p.id} className="hover:bg-slate-50">
            <td className="px-4 py-3 font-medium"><Link href={`/projects/${p.id}`} className="text-blue-600 hover:underline">{p.name}</Link></td>
            <td className="px-4 py-3 text-slate-600">{p.description ?? "—"}</td>
            <td className="px-4 py-3"><Badge value={p.environment} /></td>
            <td className="px-4 py-3 text-slate-500">{fmtDate(p.createdAt)}</td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-2">
                <Link href={`/projects/${p.id}`} className={btnGhost}>Membres</Link>
                {isAdmin && <button className={btnDanger} onClick={() => remove(p)}>Supprimer</button>}
              </div>
            </td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
