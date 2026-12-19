"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, useList } from "@/lib/hooks";
import { ALERT_STATUSES, METRIC_TYPES, SEVERITIES, type Alert, type AlertRule, type Server } from "@/lib/types";
import { Badge, btnDanger, btnGhost, btnPrimary, Card, ErrorBox, Field, inputCls, PageHeader, Pagination, Select, Table } from "@/components/ui";

function Incidents({ servers }: { servers: Server[] }) {
  const { canWrite, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const { items, meta, loading, error, reload } = useList<Alert>("/alerts", { page, limit: 10, status, severity });
  const serverName = (id: string) => servers.find((s) => s.id === id)?.name ?? id.slice(0, 8);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ serverId: "", severity: "MEDIUM", message: "" });
  const [formError, setFormError] = useState("");

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      await api("/alerts", { method: "POST", body: { ...form, message: form.message.trim() } });
      setForm({ serverId: "", severity: "MEDIUM", message: "" });
      setOpen(false);
      reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function action(a: Alert, what: "acknowledge" | "resolve") {
    try {
      await api(`/alerts/${a.id}/${what}`, { method: "PATCH" });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  async function remove(a: Alert) {
    if (!window.confirm("Supprimer cette alerte ?")) return;
    try {
      await api(`/alerts/${a.id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="w-44"><Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={ALERT_STATUSES} placeholder="Tous les statuts" /></div>
        <div className="w-44"><Select value={severity} onChange={(v) => { setSeverity(v); setPage(1); }} options={SEVERITIES} placeholder="Toutes les gravités" /></div>
        {canWrite && <button className={`${btnPrimary} ml-auto`} onClick={() => setOpen(!open)}>{open ? "Fermer" : "+ Créer une alerte"}</button>}
      </div>

      {open && (
        <Card className="mb-4">
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3"><ErrorBox message={formError} /></div>
            <Field label="Serveur">
              <select className={inputCls} required value={form.serverId} onChange={(e) => setForm({ ...form, serverId: e.target.value })}>
                <option value="">Choisir…</option>
                {servers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Gravité"><Select value={form.severity} onChange={(v) => setForm({ ...form, severity: v })} options={SEVERITIES} /></Field>
            <Field label="Message"><input className={inputCls} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
            <div className="sm:col-span-3"><button className={btnPrimary}>Créer l&apos;alerte (un mail sera envoyé aux Admin / DevOps)</button></div>
          </form>
        </Card>
      )}
      <ErrorBox message={error} />

      <Table head={["Gravité", "Message", "Serveur", "Statut", "Date", ""]} empty={items.length === 0} loading={loading}>
        {items.map((a) => (
          <tr key={a.id} className="hover:bg-slate-50">
            <td className="px-4 py-3"><Badge value={a.severity} /></td>
            <td className="px-4 py-3">{a.message}</td>
            <td className="px-4 py-3">{serverName(a.serverId)}</td>
            <td className="px-4 py-3"><Badge value={a.status} /></td>
            <td className="px-4 py-3 text-slate-500">{fmtDate(a.createdAt)}</td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-2">
                {canWrite && a.status === "OPEN" && <button className={btnGhost} onClick={() => action(a, "acknowledge")}>Acquitter</button>}
                {canWrite && a.status !== "RESOLVED" && <button className={btnGhost} onClick={() => action(a, "resolve")}>Résoudre</button>}
                {isAdmin && <button className={btnDanger} onClick={() => remove(a)}>Supprimer</button>}
              </div>
            </td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}

function Rules({ servers }: { servers: Server[] }) {
  const { canWrite, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const { items, meta, loading, error, reload } = useList<AlertRule>("/alert-rules", { page, limit: 10 });
  const serverName = (id?: string) => (id ? servers.find((s) => s.id === id)?.name ?? id.slice(0, 8) : "Tous les serveurs");

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", metric: "CPU", threshold: "85", severity: "HIGH", serverId: "" });
  const [formError, setFormError] = useState("");

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      await api("/alert-rules", {
        method: "POST",
        body: {
          name: form.name.trim(), metric: form.metric, threshold: Number(form.threshold), severity: form.severity,
          ...(form.serverId && { serverId: form.serverId }),
        },
      });
      setForm({ name: "", metric: "CPU", threshold: "85", severity: "HIGH", serverId: "" });
      setOpen(false);
      reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function toggle(r: AlertRule) {
    try {
      await api(`/alert-rules/${r.id}`, { method: "PATCH", body: { enabled: !r.enabled } });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  async function remove(r: AlertRule) {
    if (!window.confirm(`Supprimer la règle « ${r.name} » ?`)) return;
    try {
      await api(`/alert-rules/${r.id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">Quand une mesure dépasse le seuil, une alerte est créée et un mail est envoyé.</p>
        {canWrite && <button className={btnPrimary} onClick={() => setOpen(!open)}>{open ? "Fermer" : "+ Nouvelle règle"}</button>}
      </div>

      {open && (
        <Card className="mb-4">
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-5">
            <div className="sm:col-span-5"><ErrorBox message={formError} /></div>
            <Field label="Nom"><input className={inputCls} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Métrique"><Select value={form.metric} onChange={(v) => setForm({ ...form, metric: v })} options={METRIC_TYPES} /></Field>
            <Field label="Seuil (%)"><input className={inputCls} type="number" min={0} max={100} required value={form.threshold} onChange={(e) => setForm({ ...form, threshold: e.target.value })} /></Field>
            <Field label="Gravité"><Select value={form.severity} onChange={(v) => setForm({ ...form, severity: v })} options={SEVERITIES} /></Field>
            <Field label="Serveur (optionnel)">
              <select className={inputCls} value={form.serverId} onChange={(e) => setForm({ ...form, serverId: e.target.value })}>
                <option value="">Tous les serveurs</option>
                {servers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-5"><button className={btnPrimary}>Créer la règle</button></div>
          </form>
        </Card>
      )}
      <ErrorBox message={error} />

      <Table head={["Règle", "Condition", "Gravité", "Portée", "Active", ""]} empty={items.length === 0} loading={loading}>
        {items.map((r) => (
          <tr key={r.id} className="hover:bg-slate-50">
            <td className="px-4 py-3 font-medium">{r.name}</td>
            <td className="px-4 py-3">{r.metric} &gt; {r.threshold}%</td>
            <td className="px-4 py-3"><Badge value={r.severity} /></td>
            <td className="px-4 py-3">{serverName(r.serverId)}</td>
            <td className="px-4 py-3">
              {canWrite ? <button className={btnGhost} onClick={() => toggle(r)}>{r.enabled ? "Oui · désactiver" : "Non · activer"}</button> : r.enabled ? "Oui" : "Non"}
            </td>
            <td className="px-4 py-3 text-right">{isAdmin && <button className={btnDanger} onClick={() => remove(r)}>Supprimer</button>}</td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}

export default function AlertsPage() {
  const [tab, setTab] = useState<"incidents" | "rules">("incidents");
  const servers = useList<Server>("/servers", { limit: 100 });
  const tabCls = (t: string) =>
    `border-b-2 px-4 py-2 text-sm font-medium ${tab === t ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800"}`;

  return (
    <>
      <PageHeader title="Alertes" subtitle="Incidents et seuils d'alerte configurables" />
      <div className="mb-5 flex gap-2 border-b border-slate-200">
        <button className={tabCls("incidents")} onClick={() => setTab("incidents")}>Incidents</button>
        <button className={tabCls("rules")} onClick={() => setTab("rules")}>Règles d&apos;alerte</button>
      </div>
      {tab === "incidents" ? <Incidents servers={servers.items} /> : <Rules servers={servers.items} />}
    </>
  );
}
