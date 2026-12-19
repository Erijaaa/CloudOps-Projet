"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, useFetch, useList } from "@/lib/hooks";
import { SERVER_STATUSES, type Alert, type Application, type Metric, type Server, type Uptime } from "@/lib/types";
import { Badge, btnPrimary, Card, ErrorBox, Field, inputCls, PageHeader, Select } from "@/components/ui";
import { LineChart } from "@/components/line-chart";

export default function ServerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { canWrite } = useAuth();
  const server = useFetch<Server>(`/servers/${id}`);
  const metrics = useFetch<Metric[]>(`/servers/${id}/metrics`, { limit: 30 });
  const uptime = useFetch<Uptime>(`/servers/${id}/uptime`);
  const apps = useList<Application>("/applications", { serverId: id, limit: 50 });
  const alerts = useList<Alert>("/alerts", { serverId: id, limit: 5 });

  const [m, setM] = useState({ cpuUsage: "", ramUsage: "", available: true });
  const [formError, setFormError] = useState("");

  async function addMetric(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      await api(`/servers/${id}/metrics`, {
        method: "POST",
        body: { cpuUsage: Number(m.cpuUsage), ramUsage: Number(m.ramUsage), available: m.available },
      });
      setM({ cpuUsage: "", ramUsage: "", available: true });
      metrics.reload();
      uptime.reload();
      alerts.reload(); // une mesure peut déclencher une alerte
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function changeStatus(status: string) {
    try {
      await api(`/servers/${id}`, { method: "PATCH", body: { status } });
      server.reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  const s = server.data;
  // L'API renvoie les plus récentes d'abord : on inverse pour tracer de gauche à droite
  const points = [...(metrics.data ?? [])].reverse();

  return (
    <>
      <Link href="/servers" className="mb-3 inline-block text-sm text-blue-600">← Retour aux serveurs</Link>
      <ErrorBox message={server.error} />
      {s && (
        <>
          <PageHeader
            title={s.name}
            subtitle={`${s.provider} · ${s.region} · ${s.ipAddress}`}
            action={
              canWrite ? (
                <div className="w-44"><Select value={s.status} onChange={changeStatus} options={SERVER_STATUSES} /></div>
              ) : (
                <Badge value={s.status} />
              )
            }
          />
          <div className="grid gap-4 sm:grid-cols-4">
            <Card><p className="text-sm text-slate-500">CPU</p><p className="text-2xl font-semibold">{s.cpuCores} vCPU</p></Card>
            <Card><p className="text-sm text-slate-500">RAM</p><p className="text-2xl font-semibold">{s.ramGb} Go</p></Card>
            <Card><p className="text-sm text-slate-500">Stockage</p><p className="text-2xl font-semibold">{s.storageGb} Go</p></Card>
            <Card>
              <p className="text-sm text-slate-500">Disponibilité</p>
              <p className="text-2xl font-semibold">{uptime.data ? `${uptime.data.uptimePercent}%` : "—"}</p>
              <p className="text-xs text-slate-400">{uptime.data?.samples ?? 0} mesure(s)</p>
            </Card>
          </div>

          <Card className="mt-6">
            <h2 className="mb-3 font-semibold">Supervision CPU / RAM</h2>
            <LineChart
              labels={points.map((p) => fmtDate(p.createdAt))}
              series={[
                { name: "CPU", color: "#2563eb", values: points.map((p) => p.cpuUsage) },
                { name: "RAM", color: "#16a34a", values: points.map((p) => p.ramUsage) },
              ]}
            />
            {canWrite && (
              <form onSubmit={addMetric} className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
                <Field label="CPU (%)"><input className={`${inputCls} w-28`} type="number" min={0} max={100} step="any" required value={m.cpuUsage} onChange={(e) => setM({ ...m, cpuUsage: e.target.value })} /></Field>
                <Field label="RAM (%)"><input className={`${inputCls} w-28`} type="number" min={0} max={100} step="any" required value={m.ramUsage} onChange={(e) => setM({ ...m, ramUsage: e.target.value })} /></Field>
                <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={m.available} onChange={(e) => setM({ ...m, available: e.target.checked })} /> Disponible</label>
                <button className={btnPrimary}>Enregistrer une mesure</button>
                <div className="w-full"><ErrorBox message={formError} /></div>
              </form>
            )}
          </Card>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="mb-3 font-semibold">Applications hébergées</h2>
              {apps.items.length === 0 ? <p className="text-sm text-slate-400">Aucune application</p> : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {apps.items.map((a) => (
                    <li key={a.id} className="flex items-center justify-between py-2">
                      <span>{a.name} <span className="text-slate-400">v{a.version}</span></span>
                      <span className="flex gap-2"><Badge value={a.environment} /><Badge value={a.status} /></span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <h2 className="mb-3 font-semibold">Dernières alertes</h2>
              {alerts.items.length === 0 ? <p className="text-sm text-slate-400">Aucune alerte</p> : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {alerts.items.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                      <span className="flex items-center gap-2"><Badge value={a.severity} />{a.message}</span>
                      <Badge value={a.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
