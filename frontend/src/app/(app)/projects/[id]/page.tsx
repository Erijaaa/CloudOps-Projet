"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, useFetch, useList } from "@/lib/hooks";
import { MEMBER_ROLES, type Project, type ProjectMember, type User } from "@/lib/types";
import { Badge, btnDanger, btnPrimary, Card, ErrorBox, Field, inputCls, PageHeader, Select, Table } from "@/components/ui";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { canWrite } = useAuth();
  const project = useFetch<Project>(`/projects/${id}`);
  const members = useFetch<ProjectMember[]>(`/projects/${id}/members`);
  const users = useList<User>("/users", { limit: 100 });
  const user = (uid: string) => users.items.find((u) => u.id === uid);

  const [userId, setUserId] = useState("");
  const [memberRole, setMemberRole] = useState("MEMBER");
  const [formError, setFormError] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      await api(`/projects/${id}/members`, { method: "POST", body: { userId, memberRole } });
      setUserId("");
      members.reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function remove(uid: string) {
    if (!window.confirm("Retirer ce membre du projet ?")) return;
    try {
      await api(`/projects/${id}/members/${uid}`, { method: "DELETE" });
      members.reload();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  const p = project.data;
  const list = members.data ?? [];
  const available = users.items.filter((u) => !list.some((m) => m.userId === u.id));

  return (
    <>
      <Link href="/projects" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={16} /> Retour aux projets</Link>
      <ErrorBox message={project.error} />
      {p && (
        <>
          <PageHeader title={p.name} subtitle={p.description ?? "Pas de description"} action={<Badge value={p.environment} />} />
          <Card className="mb-6">
            <h2 className="mb-4 text-base font-bold">Ajouter un membre</h2>
            {canWrite ? (
              <form onSubmit={add} className="flex flex-wrap items-end gap-3">
                <Field label="Utilisateur">
                  <select className={`${inputCls} w-64`} required value={userId} onChange={(e) => setUserId(e.target.value)}>
                    <option value="">Choisir…</option>
                    {available.map((u) => <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>)}
                  </select>
                </Field>
                <Field label="Rôle dans le projet"><div className="w-40"><Select value={memberRole} onChange={setMemberRole} options={MEMBER_ROLES} /></div></Field>
                <button className={btnPrimary}>Ajouter</button>
                <div className="w-full"><ErrorBox message={formError} /></div>
              </form>
            ) : (
              <p className="text-sm text-muted">Seuls les rôles Admin et DevOps peuvent gérer les membres.</p>
            )}
          </Card>

          <h2 className="mb-4 text-base font-bold">Membres ({list.length})</h2>
          <ErrorBox message={members.error} />
          <Table head={["Nom", "Email", "Rôle projet", "Affecté le", ""]} empty={list.length === 0} loading={members.loading}>
            {list.map((m) => (
              <tr key={m.id}>
                <td className="px-5 py-4 font-medium">{user(m.userId)?.fullName ?? m.userId.slice(0, 8)}</td>
                <td className="px-5 py-4 text-muted">{user(m.userId)?.email ?? "—"}</td>
                <td className="px-5 py-4"><Badge value={m.memberRole} /></td>
                <td className="px-5 py-4 text-muted">{fmtDate(m.createdAt)}</td>
                <td className="px-5 py-4 text-right">{canWrite && <button className={btnDanger} onClick={() => remove(m.userId)}>Retirer</button>}</td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </>
  );
}
