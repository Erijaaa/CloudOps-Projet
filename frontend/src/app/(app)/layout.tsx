"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AppWindow, Bell, BellRing, FolderKanban, LayoutDashboard, LogOut, Menu, Server, Users, X, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useFetch } from "@/lib/hooks";
import type { DashboardSummary } from "@/lib/types";
import { Avatar, LABELS } from "@/components/ui";
import { Logo } from "@/components/logo";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projets", icon: FolderKanban },
  { href: "/servers", label: "Serveurs", icon: Server },
  { href: "/applications", label: "Applications", icon: AppWindow },
  { href: "/alerts", label: "Alertes", icon: BellRing },
];

function NavLinks({ links, onNavigate }: { links: NavItem[]; onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex-1 space-y-1" aria-label="Navigation principale">
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <div key={href} className="relative px-4">
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${active ? "text-primary" : "text-muted hover:text-ink"}`}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              {label}
            </Link>
            {active && <span className="absolute right-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-l-full bg-primary" />}
          </div>
        );
      })}
    </nav>
  );
}

function AlertCard({ open }: { open: number | undefined }) {
  const hasAlerts = (open ?? 0) > 0;
  return (
    <div className="px-5 pb-4">
      <div className="relative mt-10 rounded-3xl bg-primary p-5 text-white">
        <span className="absolute -top-7 left-5 h-12 w-12 rounded-2xl bg-coral shadow-lg" aria-hidden />
        <span className="absolute -top-5 left-12 h-10 w-10 rounded-full bg-mint shadow-lg" aria-hidden />
        <p className="mt-4 text-lg font-extrabold leading-snug">
          {hasAlerts ? `${open} alerte${open! > 1 ? "s" : ""} à traiter` : "Tout est calme"}
        </p>
        <p className="mt-1 text-sm text-white/75">
          {hasAlerts ? "Acquittez-les avant qu'elles ne s'aggravent." : "Aucune alerte ouverte pour le moment."}
        </p>
        <Link href="/alerts" className="mt-4 block rounded-xl bg-white px-4 py-2.5 text-center text-sm font-bold text-primary">
          {hasAlerts ? "Voir les alertes" : "Voir l'historique"}
        </Link>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const summary = useFetch<DashboardSummary>(user ? "/dashboard/summary" : null);

  // Protection : sans utilisateur connecté, retour à la page de connexion
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <p className="p-8 text-muted">Chargement…</p>;

  const links = isAdmin ? [...NAV, { href: "/users", label: "Utilisateurs", icon: Users }] : NAV;
  const openAlerts = summary.data?.openAlerts;

  return (
    <div className="min-h-screen lg:flex">
      {/* Barre mobile */}
      <div className="flex items-center justify-between bg-white px-5 py-3 shadow-card lg:hidden">
        <Logo />
        <button onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu" className="rounded-xl p-2 text-ink">
          <Menu size={24} />
        </button>
      </div>
      {menuOpen && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setMenuOpen(false)} aria-hidden />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-white py-7 transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-[264px] lg:shrink-0 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between px-7">
          <Logo />
          <button onClick={() => setMenuOpen(false)} aria-label="Fermer le menu" className="rounded-xl p-2 text-muted lg:hidden">
            <X size={22} />
          </button>
        </div>
        <Suspense fallback={<div className="flex-1" />}>
          <NavLinks links={links} onNavigate={() => setMenuOpen(false)} />
        </Suspense>
        <AlertCard open={openAlerts} />
        <div className="px-7">
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-sm font-semibold text-muted hover:text-ink">
            <LogOut size={18} /> Se déconnecter
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-7">
        <div className="mb-4 flex items-center justify-end gap-5">
          <Link
            href="/alerts"
            aria-label={openAlerts ? `${openAlerts} alerte(s) ouverte(s)` : "Alertes"}
            className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-primary shadow-card"
          >
            <Bell size={20} />
            {!!openAlerts && <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-coral ring-2 ring-white" />}
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-bold text-ink">{user.fullName}</p>
              <p className="text-xs text-muted">{LABELS[user.role] ?? user.role}</p>
            </div>
            <Avatar name={user.fullName} size={44} />
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
