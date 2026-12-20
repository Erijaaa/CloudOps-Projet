import { Activity, BellRing, Server } from "lucide-react";
import { Logo } from "./logo";

const FEATURES = [
  { icon: Server, text: "Serveurs et applications au même endroit" },
  { icon: Activity, text: "Suivi de la charge CPU et RAM" },
  { icon: BellRing, text: "Alertes par seuil, avec envoi de mail" },
];

/** Page d'authentification : panneau de présentation à gauche, formulaire à droite. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-primary p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <span className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" aria-hidden />
        <span className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-white/5" aria-hidden />
        <span className="absolute bottom-40 right-16 h-16 w-16 rounded-3xl bg-coral" aria-hidden />
        <span className="absolute bottom-52 right-28 h-10 w-10 rounded-full bg-mint" aria-hidden />
        <Logo light />
        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">Toute votre infrastructure, sous contrôle.</h2>
          <ul className="mt-10 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4 text-white/90">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><Icon size={20} /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/60">Projet intégré CloudOps Manager</p>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-9 shadow-card">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-ink">{title}</h1>
          <p className="mb-7 mt-1 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
