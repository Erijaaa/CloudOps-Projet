"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { AuthShell } from "@/components/auth-shell";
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
    <AuthShell title="Connexion" subtitle="Accédez à votre tableau de bord.">
      <form onSubmit={submit} className="space-y-5">
        <ErrorBox message={error} />
        <Field label="Email">
          <input className={inputCls} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Mot de passe">
          <input className={inputCls} type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <button className={`${btnPrimary} w-full py-3`} disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
        <p className="text-center text-sm text-muted">
          Pas encore de compte ? <Link href="/register" className="font-semibold text-primary">Créer un compte</Link>
        </p>
      </form>
    </AuthShell>
  );
}
