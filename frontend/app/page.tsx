'use client';
import { useCallback, useEffect, useState } from 'react';
import Monitoring from './monitoring';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const TABS: Record<string, string[]> = {
  dashboard: [],
  monitoring: [],
  projects: ['name', 'environment'],
  servers: ['name', 'provider', 'region', 'cpu', 'ram', 'storage', 'ip', 'status'],
  applications: ['name', 'version', 'serverId', 'environment', 'status'],
  'alert-rules': ['metric', 'threshold', 'severity', 'serverId'],
  alerts: [],
};
const NUMBERS = ['cpu', 'ram', 'storage', 'serverId', 'threshold'];

export default function Home() {
  const [token, setToken] = useState('');
  const [tab, setTab] = useState('dashboard');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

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
    if (token && tab !== 'monitoring') call(tab === 'dashboard' ? 'dashboard/summary' : tab)
      .then((d) => { setData({ tab, d }); }).catch((e) => setError(e.message));
  }, [call, tab, token]);

  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, [load]);

  const run = (p: Promise<unknown>) => p.then(() => { setError(''); load(); }).catch((e) => setError(e.message));
  const values = (form: HTMLFormElement) => Object.fromEntries(
    [...new FormData(form)].filter(([, v]) => v !== '').map(([k, v]) => [k, NUMBERS.includes(k) ? Number(v) : v]),
  );

  if (!token) return (
    <main><h1>CloudOps Manager</h1><p className="error">{error}</p>
      <form onSubmit={(e) => { e.preventDefault(); run(call('auth/login', 'POST', values(e.currentTarget)).then((r) => setToken(r.access_token))); }}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Mot de passe" required />
        <button>Connexion</button>
      </form>
    </main>
  );

  const current = data?.tab === tab ? data.d : null;
  return (
    <main>
      <nav>{Object.keys(TABS).map((t) => <button key={t} onClick={() => { setTab(t); setError(''); }}>{t}</button>)}
        <button onClick={() => setToken('')}>Déconnexion</button></nav>
      <p className="error">{error}</p>
      {TABS[tab].length > 0 && (
        <form key={tab} onSubmit={(e) => { e.preventDefault(); run(call(tab, 'POST', values(e.currentTarget))); }}>
          {TABS[tab].map((f) => <input key={f} name={f} placeholder={f} />)}<button>Ajouter</button>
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
                {tab === 'alerts' && <button onClick={() => run(call(`alerts/${row.id}/resolve`, 'PATCH'))}>Résoudre</button>}
                {tab === 'servers' && <button onClick={() => run(call(`servers/${row.id}`, 'PATCH', { status: row.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE' }))}>{row.status === 'ONLINE' ? 'Arrêter' : 'Démarrer'}</button>}
                {['projects', 'servers', 'applications'].includes(tab) && <button onClick={() => run(call(`${tab}/${row.id}`, 'DELETE'))}>Supprimer</button>}
              </td>
            </tr>
          ))}
        </tbody></table></div>
      )}
    </main>
  );
}
