"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { AuthShell } from "@/components/auth-shell";
import { btnPrimary, ErrorBox, Field, inputCls } from "@/components/ui";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", fullName: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form.email.trim(), form.fullName.trim(), form.password);
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Créer un compte" subtitle="Vous aurez le rôle Viewer, sauf si vous êtes le premier inscrit (Admin).">
      <form onSubmit={submit} className="space-y-5">
        <ErrorBox message={error} />
        <Field label="Nom complet">
          <input className={inputCls} required minLength={2} autoComplete="name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </Field>
        <Field label="Email">
          <input className={inputCls} type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Mot de passe (8 caractères minimum)">
          <input className={inputCls} type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <button className={`${btnPrimary} w-full py-3`} disabled={busy}>{busy ? "Création…" : "Créer mon compte"}</button>
        <p className="text-center text-sm text-muted">
          Déjà un compte ? <Link href="/login" className="font-semibold text-primary">Se connecter</Link>
        </p>
      </form>
    </AuthShell>
  );
}
