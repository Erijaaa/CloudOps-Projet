"use client";

import Link from "next/link";
import { Activity, Cpu, HardDrive, MemoryStick, ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtShort, useFetch, useList } from "@/lib/hooks";
import { SERVER_STATUSES, type Alert, type Application, type Metric, type Server, type Uptime } from "@/lib/types";
import { Badge, btnPrimary, Card, CardTitle, ErrorBox, Field, IconTile, inputCls, PageHeader, Select } from "@/components/ui";
import { AreaChart } from "@/components/area-chart";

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
      <Link href="/servers" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={16} /> Retour aux serveurs</Link>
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
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { tone: "primary", icon: <Cpu size={22} />, label: "Processeur", value: `${s.cpuCores} vCPU` },
              { tone: "mint", icon: <MemoryStick size={22} />, label: "Mémoire", value: `${s.ramGb} Go` },
              { tone: "coral", icon: <HardDrive size={22} />, label: "Stockage", value: `${s.storageGb} Go` },
              { tone: "solid", icon: <Activity size={22} />, label: `Disponibilité · ${uptime.data?.samples ?? 0} mesure(s)`, value: uptime.data ? `${uptime.data.uptimePercent} %` : "–" },
            ].map((c) => (
              <Card key={c.label}>
                <IconTile tone={c.tone as "primary" | "mint" | "coral" | "solid"}>{c.icon}</IconTile>
                <p className="mt-5 text-[28px] font-extrabold leading-none text-ink">{c.value}</p>
                <p className="mt-2 text-sm font-medium text-muted">{c.label}</p>
              </Card>
            ))}
          </div>

          <Card className="mt-5">
            <CardTitle>Supervision CPU et RAM</CardTitle>
            {points.length > 0 ? (
              <AreaChart
                labels={points.map((p) => fmtShort(p.createdAt))}
                titles={points.map((p) => fmtDate(p.createdAt))}
                series={[
                  { name: "CPU", color: "#4b38b3", values: points.map((p) => p.cpuUsage) },
                  { name: "RAM", color: "#ff7a4d", values: points.map((p) => p.ramUsage) },
                ]}
              />
            ) : (
              <p className="py-12 text-center text-sm text-muted">
                {metrics.loading ? "Chargement…" : "Aucune mesure enregistrée pour ce serveur."}
              </p>
            )}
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

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Card>
              <CardTitle>Applications hébergées</CardTitle>
              {apps.items.length === 0 ? <p className="text-sm text-muted">Aucune application</p> : (
                <ul className="divide-y divide-slate-50 text-sm">
                  {apps.items.map((a) => (
                    <li key={a.id} className="flex items-center justify-between py-2">
                      <span>{a.name} <span className="text-muted">v{a.version}</span></span>
                      <span className="flex gap-2"><Badge value={a.environment} /><Badge value={a.status} /></span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <CardTitle>Dernières alertes</CardTitle>
              {alerts.items.length === 0 ? <p className="text-sm text-muted">Aucune alerte</p> : (
                <ul className="divide-y divide-slate-50 text-sm">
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
