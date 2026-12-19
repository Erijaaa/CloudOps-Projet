"use client";

import type { ReactNode } from "react";
import type { Meta } from "@/lib/types";

export const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
export const btnPrimary =
  "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
export const btnGhost =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50";
export const btnDanger =
  "rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>{children}</div>;
}

export function ErrorBox({ message }: { message?: string }) {
  if (!message) return null;
  return <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{message}</div>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

const BADGES: Record<string, string> = {
  ONLINE: "bg-green-100 text-green-700", RUNNING: "bg-green-100 text-green-700", RESOLVED: "bg-green-100 text-green-700",
  OFFLINE: "bg-red-100 text-red-700", STOPPED: "bg-slate-200 text-slate-700", FAILED: "bg-red-100 text-red-700",
  MAINTENANCE: "bg-amber-100 text-amber-700", ACKNOWLEDGED: "bg-amber-100 text-amber-700", OPEN: "bg-red-100 text-red-700",
  LOW: "bg-slate-100 text-slate-700", MEDIUM: "bg-amber-100 text-amber-700", HIGH: "bg-orange-100 text-orange-700", CRITICAL: "bg-red-100 text-red-700",
  DEV: "bg-slate-100 text-slate-700", STAGING: "bg-amber-100 text-amber-700", PROD: "bg-blue-100 text-blue-700",
  ADMIN: "bg-purple-100 text-purple-700", DEVOPS: "bg-blue-100 text-blue-700", VIEWER: "bg-slate-100 text-slate-700",
  LEAD: "bg-purple-100 text-purple-700", MEMBER: "bg-slate-100 text-slate-700",
};

export function Badge({ value }: { value: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGES[value] ?? "bg-slate-100 text-slate-700"}`}>
      {value}
    </span>
  );
}

export function Table({ head, children, empty, loading }: { head: string[]; children: ReactNode; empty: boolean; loading?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {children}
          {empty && (
            <tr>
              <td colSpan={head.length} className="px-4 py-8 text-center text-slate-400">
                {loading ? "Chargement…" : "Aucun élément"}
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
    <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
      <span>{meta.total} résultat(s)</span>
      <div className="flex items-center gap-2">
        <button className={btnGhost} disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Précédent</button>
        <span>Page {meta.page} / {meta.totalPages}</span>
        <button className={btnGhost} disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>Suivant</button>
      </div>
    </div>
  );
}

export function Select({ value, onChange, options, placeholder }: {
  value: string; onChange: (v: string) => void; options: readonly string[]; placeholder?: string;
}) {
  return (
    <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}
