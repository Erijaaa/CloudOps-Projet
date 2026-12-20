"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppWindow, BellRing, FolderKanban, Server as ServerIcon } from "lucide-react";
import { AreaChart } from "@/components/area-chart";
import { Donut } from "@/components/donut";
import { Badge, Card, CardTitle, ErrorBox, IconTile, inputCls, PageHeader } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtShort, useFetch, useList } from "@/lib/hooks";
import type { Alert, DashboardSummary, Metric, Server } from "@/lib/types";

function StatCard({ href, tone, icon, value, label, hint }: {
  href: string; tone: "primary" | "mint" | "coral" | "solid"; icon: React.ReactNode; value: React.ReactNode; label: string; hint?: string;
}) {
  return (
    <Link href={href} className="block rounded-3xl bg-white p-4 shadow-card sm:p-6">
      <IconTile tone={tone}>{icon}</IconTile>
      <p className="mt-5 text-[28px] font-extrabold leading-none text-ink sm:mt-6 sm:text-[34px]">{value}</p>
      <p className="mt-2 text-sm font-medium text-muted">{label}</p>
      <p className="mt-1 h-4 text-xs text-faint">{hint}</p>
    </Link>
  );
}

const SEVERITY_VIEW = [
  { key: "LOW", label: "Faible", color: "#2fcfae" },
  { key: "MEDIUM", label: "Moyenne", color: "#ffc933" },
  { key: "HIGH", label: "Élevée", color: "#ff7a4d" },
  { key: "CRITICAL", label: "Critique", color: "#e5384f" },
] as const;

export default function DashboardPage() {
  const { user } = useAuth();
  const summary = useFetch<DashboardSummary>("/dashboard/summary");
  const alerts = useList<Alert>("/alerts", { status: "OPEN", limit: 5 });
  const servers = useList<Server>("/servers", { limit: 100 });

  const [picked, setPicked] = useState("");
  // On repère les serveurs qui ont déjà des mesures (8 premiers) pour afficher un graphique utile par défaut
  const [withData, setWithData] = useState<string[] | null>(null);
  const idsKey = servers.items.slice(0, 8).map((x) => x.id).join(",");
  useEffect(() => {
    if (!idsKey) return;
    let alive = true;
    const ids = idsKey.split(",");
    Promise.all(ids.map((id) => api<Metric[]>(`/servers/${id}/metrics?limit=1`).then((r) => r.length > 0).catch(() => false))).then(
      (res) => alive && setWithData(ids.filter((_, i) => res[i])),
    );
    return () => {
      alive = false;
    };
  }, [idsKey]);
  const serverId = picked || withData?.[0] || servers.items[0]?.id;
  const metrics = useFetch<Metric[]>(serverId ? `/servers/${serverId}/metrics` : null, { limit: 30 });
  const points = [...(metrics.data ?? [])].reverse();

  const s = summary.data;
  const firstName = user?.fullName.split(" ")[0];
  const onlinePct = s && s.totalServers ? Math.round((s.onlineServers / s.totalServers) * 100) : 0;
  const serverName = (id: string) => servers.items.find((x) => x.id === id)?.name ?? "—";

  // Répartition des serveurs par région (5 premières)
  const byRegion = Object.entries(
    servers.items.reduce<Record<string, number>>((acc, x) => ({ ...acc, [x.region]: (acc[x.region] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxRegion = Math.max(1, ...byRegion.map(([, n]) => n));

  return (
    <>
      <PageHeader title="Dashboard" subtitle={<>Bonjour <span className="font-semibold text-coral">{firstName}</span>, voici l&apos;état de votre infrastructure.</>} />
      <ErrorBox message={summary.error} />

      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        <StatCard href="/projects" tone="primary" icon={<FolderKanban size={22} />} value={s?.totalProjects ?? "–"} label="Projets" />
        <StatCard href="/servers" tone="mint" icon={<ServerIcon size={22} />} value={s ? `${s.onlineServers}/${s.totalServers}` : "–"} label="Serveurs en ligne" hint={s?.totalServers ? `${onlinePct} % disponibles` : undefined} />
        <StatCard href="/applications" tone="coral" icon={<AppWindow size={22} />} value={s?.totalApplications ?? "–"} label="Applications" />
        <StatCard href="/alerts" tone="solid" icon={<BellRing size={22} />} value={s?.openAlerts ?? "–"} label="Alertes ouvertes" hint={s?.alertsBySeverity.CRITICAL ? `dont ${s.alertsBySeverity.CRITICAL} critique(s)` : undefined} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardTitle
            aside={
              servers.items.length > 0 && (
                <div className="w-52">
                  <select aria-label="Serveur affiché" className={`${inputCls} cursor-pointer`} value={serverId ?? ""} onChange={(e) => setPicked(e.target.value)}>
                    {servers.items.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}{withData && idsKey.includes(x.id) && !withData.includes(x.id) ? " (aucune mesure)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )
            }
          >
            Charge CPU et RAM
          </CardTitle>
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
            <div className="flex h-64 flex-col items-center justify-center text-center text-sm text-muted">
              <p>{metrics.loading || servers.loading ? "Chargement…" : "Aucune mesure pour ce serveur."}</p>
              {!metrics.loading && !servers.loading && (
                <Link href={serverId ? `/servers/${serverId}` : "/servers"} className="mt-2 font-semibold text-primary">
                  {serverId ? "Enregistrer une première mesure" : "Ajouter un serveur"}
                </Link>
              )}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>Alertes par gravité</CardTitle>
          <Donut
            centerLabel="alertes ouvertes"
            segments={SEVERITY_VIEW.map((v) => ({ label: v.label, color: v.color, value: s?.alertsBySeverity[v.key] ?? 0 }))}
          />
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4">
            {SEVERITY_VIEW.map((v) => (
              <div key={v.key} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2.5 w-2.5 rounded-full" style={{ background: v.color }} />
                <div>
                  <p className="text-sm font-bold text-ink">{v.label}</p>
                  <p className="text-xs text-muted">{s?.alertsBySeverity[v.key] ?? 0} alerte(s)</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Card>
          <CardTitle aside={<Link href="/alerts" className="text-sm font-semibold text-primary">Tout voir</Link>}>Dernières alertes ouvertes</CardTitle>
          {alerts.items.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">Aucune alerte ouverte. Votre infrastructure est calme.</p>
          ) : (
            <ul className="divide-y divide-slate-50">
              {alerts.items.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{a.message}</p>
                    <p className="text-xs text-muted">{serverName(a.serverId)} · {fmtDate(a.createdAt)}</p>
                  </div>
                  <Badge value={a.severity} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="rounded-3xl bg-coral p-6 text-white shadow-[0_16px_40px_rgba(244,87,42,0.28)]">
          <h2 className="text-base font-bold">Serveurs par région</h2>
          <p className="mt-1 text-sm text-white/85">{servers.items.length} serveur(s) au total</p>
          {byRegion.length === 0 ? (
            <p className="mt-8 text-sm text-white/90">Ajoutez un serveur pour voir sa répartition.</p>
          ) : (
            <ul className="mt-6 space-y-4">
              {byRegion.map(([region, count]) => (
                <li key={region}>
                  <div className="mb-1.5 flex justify-between text-sm font-semibold">
                    <span>{region}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/25">
                    <div className="h-2.5 rounded-full bg-white" style={{ width: `${(count / maxRegion) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
