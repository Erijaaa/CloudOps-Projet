"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui";

type NavItem = { href: string; label: string };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/projects", label: "Projets" },
  { href: "/servers", label: "Serveurs" },
  { href: "/applications", label: "Applications" },
  { href: "/alerts", label: "Alertes" },
];

function NavLinks({ links }: { links: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="flex-1 space-y-1">
      {links.map((l) => {
        const active = pathname === l.href || pathname.startsWith(l.href + "/");
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`block rounded-lg px-3 py-2 text-sm ${active ? "bg-slate-700 text-white" : "hover:bg-slate-800"}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, logout } = useAuth();
  const router = useRouter();

  // Protection : sans utilisateur connecté, retour à la page de connexion
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <p className="p-8 text-slate-500">Chargement…</p>;

  const links = isAdmin ? [...NAV, { href: "/users", label: "Utilisateurs" }] : NAV;

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col bg-slate-900 p-4 text-slate-300">
        <div className="mb-8 px-2 text-lg font-bold text-white">☁ CloudOps</div>
        <Suspense fallback={<div className="flex-1" />}>
          <NavLinks links={links} />
        </Suspense>
        <div className="border-t border-slate-700 pt-4 text-sm">
          <p className="truncate font-medium text-white">{user.fullName}</p>
          <p className="mb-2 truncate text-xs text-slate-400">{user.email}</p>
          <div className="mb-3"><Badge value={user.role} /></div>
          <button onClick={logout} className="w-full rounded-lg border border-slate-600 px-3 py-1.5 text-left hover:bg-slate-800">
            Se déconnecter
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-8">{children}</main>
    </div>
  );
}
