"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, useList } from "@/lib/hooks";
import { ROLES, type User } from "@/lib/types";
import { btnDanger, ErrorBox, inputCls, PageHeader, Pagination, Select, Table } from "@/components/ui";

export default function UsersPage() {
  const { user: me, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { items, meta, loading, error, reload } = useList<User>("/users", { page, limit: 10, search });

  async function changeRole(u: User, role: string) {
    try {
      await api(`/users/${u.id}`, { method: "PATCH", body: { role } });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  async function remove(u: User) {
    if (!window.confirm(`Supprimer l'utilisateur ${u.email} ?`)) return;
    try {
      await api(`/users/${u.id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  if (!isAdmin) return <p className="text-slate-500">Cette page est réservée aux administrateurs.</p>;

  return (
    <>
      <PageHeader title="Utilisateurs" subtitle="Gérez les comptes et leurs rôles" />
      <input className={`${inputCls} mb-4 max-w-xs`} placeholder="Rechercher…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      <ErrorBox message={error} />
      <Table head={["Nom", "Email", "Rôle", "Inscrit le", ""]} empty={items.length === 0} loading={loading}>
        {items.map((u) => (
          <tr key={u.id} className="hover:bg-slate-50">
            <td className="px-4 py-3 font-medium">{u.fullName}</td>
            <td className="px-4 py-3 text-slate-600">{u.email}</td>
            <td className="px-4 py-3">
              <div className="w-36"><Select value={u.role} onChange={(v) => changeRole(u, v)} options={ROLES} /></div>
            </td>
            <td className="px-4 py-3 text-slate-500">{fmtDate(u.createdAt)}</td>
            <td className="px-4 py-3 text-right">{u.id !== me?.id && <button className={btnDanger} onClick={() => remove(u)}>Supprimer</button>}</td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
