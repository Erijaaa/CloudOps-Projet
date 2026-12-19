"use client";

import Link from "next/link";
import { Badge, Card, ErrorBox, PageHeader } from "@/components/ui";
import { fmtDate, useFetch, useList } from "@/lib/hooks";
import { SEVERITIES, type Alert, type DashboardSummary } from "@/lib/types";

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </Card>
  );
}

function Gauge({ label, value }: { label: string; value: number }) {
  const color = value >= 85 ? "bg-red-500" : value >= 60 ? "bg-amber-500" : "bg-green-500";
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-slate-100">
        <div className={`h-2.5 rounded-full ${color}`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: s, error, loading } = useFetch<DashboardSummary>("/dashboard/summary");
  const { items: openAlerts } = useList<Alert>("/alerts", { status: "OPEN", limit: 5 });

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Vue d'ensemble de votre infrastructure" />
      <ErrorBox message={error} />
      {loading && <p className="text-slate-500">Chargement…</p>}
      {s && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Projets" value={s.totalProjects} />
            <Stat label="Serveurs en ligne" value={`${s.onlineServers} / ${s.totalServers}`} />
            <Stat label="Applications" value={s.totalApplications} />
            <Stat label="Alertes ouvertes" value={s.openAlerts} />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="mb-4 font-semibold">Utilisation moyenne</h2>
              <div className="space-y-4">
                <Gauge label="CPU" value={s.avgCpu} />
                <Gauge label="RAM" value={s.avgRam} />
              </div>
            </Card>
            <Card>
              <h2 className="mb-4 font-semibold">Alertes ouvertes par gravité</h2>
              <div className="grid grid-cols-4 gap-2 text-center">
                {SEVERITIES.map((sev) => (
                  <div key={sev} className="rounded-lg bg-slate-50 p-3">
                    <p className="text-2xl font-semibold">{s.alertsBySeverity[sev] ?? 0}</p>
                    <Badge value={sev} />
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Dernières alertes ouvertes</h2>
              <Link href="/alerts" className="text-sm text-blue-600">Tout voir</Link>
            </div>
            {openAlerts.length === 0 ? (
              <p className="text-sm text-slate-400">Aucune alerte ouverte 🎉</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {openAlerts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="flex items-center gap-2"><Badge value={a.severity} /> {a.message}</span>
                    <span className="shrink-0 text-xs text-slate-400">{fmtDate(a.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </>
  );
}
