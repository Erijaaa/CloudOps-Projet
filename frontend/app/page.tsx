'use client';
import { useCallback, useEffect, useState } from 'react';
import Monitoring from './monitoring';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const TABS: Record<string, string[]> = {
  dashboard: [],
  monitoring: [],
  projects: ['name', 'description', 'environment'],
  servers: ['name', 'provider', 'region', 'cpu', 'ram', 'storage', 'ip', 'status', 'projectId'],
  applications: ['name', 'version', 'serverId', 'environment', 'status'],
  'alert-rules': ['metric', 'threshold', 'severity', 'serverId'],
  alerts: [],
};
const NUMBERS = ['cpu', 'ram', 'storage', 'serverId', 'threshold', 'projectId'];
const LISTS = ['projects', 'servers', 'applications'];

export default function Home() {
  const [token, setToken] = useState('');
  const [tab, setTab] = useState('dashboard');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [role, setRole] = useState('');
  const [editing, setEditing] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [signup, setSignup] = useState(false);

  const call = useCallback(async (path: string, method = 'GET', body?: object) => {
    const res = await fetch(`${API}/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body && JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(String(json.message));
    return json;
  }, [token]);

  const load = useCallback(() => {
    if (token && tab !== 'monitoring') call(tab === 'dashboard' ? 'dashboard/summary' : LISTS.includes(tab) ? `${tab}?page=${page}&search=${encodeURIComponent(search)}` : tab)
      .then((d) => { setData({ tab, d }); }).catch((e) => setError(e.message));
  }, [call, tab, token, page, search]);

  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, [load]);

  const run = (p: Promise<unknown>) => p.then(() => { setError(''); load(); }).catch((e) => setError(e.message));
  const values = (form: HTMLFormElement) => Object.fromEntries(
    [...new FormData(form)].filter(([, v]) => v !== '').map(([k, v]) => [k, NUMBERS.includes(k) ? Number(v) : v]),
  );

  if (!token) return (
    <main><h1>CloudOps Manager</h1><p className="error">{error}</p>
      <form onSubmit={(e) => { e.preventDefault(); run(call(signup ? 'auth/register' : 'auth/login', 'POST', values(e.currentTarget)).then((r) => { setRole(r.user.role); setToken(r.access_token); })); }}>
        {signup && <input name="name" placeholder="Nom" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Mot de passe" required />
        <button>{signup ? 'S’inscrire' : 'Connexion'}</button>
        <button type="button" onClick={() => setSignup(!signup)}>{signup ? 'J’ai un compte' : 'Créer un compte'}</button>
      </form>
    </main>
  );

  const current = data?.tab === tab ? data.d : null;
  return (
    <main>
      <nav>{Object.keys(TABS).map((t) => <button key={t} onClick={() => { setTab(t); setError(''); setEditing(null); setSearch(''); setPage(1); }}>{t}</button>)}
        <button onClick={() => setToken('')}>Déconnexion</button></nav>
      <p className="error">{error}</p>
      <p>Rôle : {role}</p>
      {LISTS.includes(tab) && (
        <nav>
          <input placeholder="Rechercher par nom" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>Précédent</button>
          <span>Page {page}</span>
          <button disabled={(data?.d?.length ?? 0) < 20} onClick={() => setPage(page + 1)}>Suivant</button>
        </nav>
      )}
      {TABS[tab].length > 0 && role !== 'VIEWER' && (
        <form key={`${tab}-${editing?.id ?? 'new'}`} onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          run(call(editing ? `${tab}/${editing.id}` : tab, editing ? 'PATCH' : 'POST', values(form)).then(() => { setEditing(null); form.reset(); }));
        }}>
          {TABS[tab].map((f) => <input key={f} name={f} placeholder={f} defaultValue={editing?.[f] ?? ''} />)}<button>{editing ? 'Enregistrer' : 'Ajouter'}</button>
          {editing && <button type="button" onClick={() => setEditing(null)}>Annuler</button>}
        </form>
      )}
      {tab === 'monitoring' ? <Monitoring call={call} /> : !current ? <p>Chargement…</p> : tab === 'dashboard' ? (
        <section>{Object.entries(current).map(([k, v]) => (
          <article key={k}>{k}<h2>{Math.round(Number(v))}</h2>{k.startsWith('avg') && <progress max={100} value={Number(v)} />}</article>
        ))}</section>
      ) : (
        <div className="table"><table><tbody>
          {current.map((row: any) => (
            <tr key={row.id}>
              {Object.entries(row).map(([k, v]) => <td key={k}><small>{k}</small><br />{String(v ?? '—')}</td>)}
              <td>
                {tab === 'alerts' && role !== 'VIEWER' && <button onClick={() => run(call(`alerts/${row.id}/resolve`, 'PATCH'))}>Résoudre</button>}
                {TABS[tab].length > 0 && role !== 'VIEWER' && <button onClick={() => setEditing(row)}>Modifier</button>}
                {tab === 'servers' && role !== 'VIEWER' && <button onClick={() => run(call(`servers/${row.id}`, 'PATCH', { status: row.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE' }))}>{row.status === 'ONLINE' ? 'Arrêter' : 'Démarrer'}</button>}
                {TABS[tab].length > 0 && role === 'ADMIN' && <button onClick={() => run(call(`${tab}/${row.id}`, 'DELETE'))}>Supprimer</button>}
              </td>
            </tr>
          ))}
        </tbody></table></div>
      )}
    </main>
  );
}
