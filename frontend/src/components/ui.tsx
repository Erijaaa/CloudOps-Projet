"use client";

import type { ReactNode } from "react";
import type { Meta } from "@/lib/types";

/* ---------- Styles partagés ---------- */
export const inputCls =
  "w-full rounded-xl border border-[#dcdff5] bg-white px-4 py-2.5 text-sm text-ink placeholder:text-faint outline-none transition-colors focus:border-primary focus:ring-4 focus:ring-primary/10";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(75,56,179,0.28)] hover:bg-primary-dark disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center rounded-xl bg-primary-soft px-3.5 py-2 text-sm font-semibold text-primary hover:bg-[#dfdaf8] disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center rounded-xl bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50";

/* ---------- Structure ---------- */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-6 shadow-card ${className}`}>{children}</div>;
}

export function CardTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-base font-bold text-ink">{children}</h2>
      {aside}
    </div>
  );
}

export function ErrorBox({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
      {message}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

/** Pastille d'icône colorée, comme sur les cartes de statistiques. */
export function IconTile({ tone, children }: { tone: "primary" | "mint" | "coral" | "solid"; children: ReactNode }) {
  const tones = {
    primary: "bg-primary-soft text-primary",
    mint: "bg-mint-soft text-[#139a80]",
    coral: "bg-coral-soft text-coral",
    solid: "bg-primary text-white",
  } as const;
  return <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tones[tone]}`}>{children}</span>;
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-coral to-[#ff9a6c] font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

/* ---------- Badges ---------- */
const BADGES: Record<string, string> = {
  ONLINE: "bg-mint-soft text-[#0f8a72]", RUNNING: "bg-mint-soft text-[#0f8a72]", RESOLVED: "bg-mint-soft text-[#0f8a72]",
  OFFLINE: "bg-red-50 text-red-700", STOPPED: "bg-slate-100 text-slate-600", FAILED: "bg-red-50 text-red-700",
  MAINTENANCE: "bg-amber-50 text-amber-700", ACKNOWLEDGED: "bg-amber-50 text-amber-700", OPEN: "bg-coral-soft text-[#c2410c]",
  LOW: "bg-mint-soft text-[#0f8a72]", MEDIUM: "bg-amber-50 text-amber-700", HIGH: "bg-coral-soft text-[#c2410c]", CRITICAL: "bg-red-100 text-red-700",
  DEV: "bg-slate-100 text-slate-600", STAGING: "bg-amber-50 text-amber-700", PROD: "bg-primary-soft text-primary",
  ADMIN: "bg-primary-soft text-primary", DEVOPS: "bg-sky-50 text-sky-700", VIEWER: "bg-slate-100 text-slate-600",
  LEAD: "bg-primary-soft text-primary", MEMBER: "bg-slate-100 text-slate-600",
};

export const LABELS: Record<string, string> = {
  ONLINE: "En ligne", OFFLINE: "Hors ligne", MAINTENANCE: "Maintenance",
  RUNNING: "En cours", STOPPED: "Arrêtée", FAILED: "En échec",
  OPEN: "Ouverte", ACKNOWLEDGED: "Acquittée", RESOLVED: "Résolue",
  LOW: "Faible", MEDIUM: "Moyenne", HIGH: "Élevée", CRITICAL: "Critique",
  DEV: "Dev", STAGING: "Staging", PROD: "Production",
  ADMIN: "Admin", DEVOPS: "DevOps", VIEWER: "Viewer", LEAD: "Responsable", MEMBER: "Membre",
};

export function Badge({ value }: { value: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${BADGES[value] ?? "bg-slate-100 text-slate-600"}`}>
      {LABELS[value] ?? value}
    </span>
  );
}

/* ---------- Tableau ---------- */
export function Table({ head, children, empty, loading }: { head: string[]; children: ReactNode; empty: boolean; loading?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs text-muted">
            {head.map((h, i) => (
              <th key={i} className="px-5 py-4 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {children}
          {empty && (
            <tr>
              <td colSpan={head.length} className="px-5 py-12 text-center text-muted">
                {loading ? "Chargement…" : "Rien à afficher pour le moment."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ meta, onPage }: { meta?: Meta; onPage: (p: number) => void }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <div className="mt-5 flex items-center justify-between text-sm text-muted">
      <span>{meta.total} résultat(s)</span>
      <div className="flex items-center gap-3">
        <button className={btnGhost} disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Précédent</button>
        <span>Page {meta.page} sur {meta.totalPages}</span>
        <button className={btnGhost} disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>Suivant</button>
      </div>
    </div>
  );
}

export function Select({ value, onChange, options, placeholder }: {
  value: string; onChange: (v: string) => void; options: readonly string[]; placeholder?: string;
}) {
  return (
    <select className={`${inputCls} cursor-pointer`} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o} value={o}>{LABELS[o] ?? o}</option>
      ))}
    </select>
  );
}
