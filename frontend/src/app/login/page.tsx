"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { btnPrimary, ErrorBox, Field, inputCls } from "@/components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CloudOps Manager</h1>
          <p className="text-sm text-slate-500">Connectez-vous pour continuer</p>
        </div>
        <ErrorBox message={error} />
        <Field label="Email">
          <input className={inputCls} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Mot de passe">
          <input className={inputCls} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <button className={`${btnPrimary} w-full`} disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
        <p className="text-center text-sm text-slate-500">
          Pas de compte ? <Link href="/register" className="font-medium text-blue-600">Créer un compte</Link>
        </p>
      </form>
    </main>
  );
}
