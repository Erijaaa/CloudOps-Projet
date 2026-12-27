'use client';
import { useEffect, useState } from 'react';

type Call = (path: string) => Promise<any>;

export default function Monitoring({ call }: { call: Call }) {
  const [servers, setServers] = useState<any[] | null>(null);
  const [id, setId] = useState<number>();
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    call('servers').then((list) => { setServers(list); setId(list[0]?.id); }).catch((e) => setError(e.message));
  }, [call]);

  useEffect(() => {
    if (!id) return;
    const load = () => Promise.all([call(`servers/${id}/metrics`), call(`servers/${id}/uptime`)])
      .then(([metrics, up]) => { setResult({ id, metrics: metrics.reverse(), ...up }); setError(''); })
      .catch((e) => setError(e.message));
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [call, id]);

  if (error) return <p className="error">{error}</p>;
  if (!servers) return <p>Chargement…</p>;
  if (!servers.length) return <p>Aucun serveur : ajoutez-en un d’abord.</p>;

  const data = result?.id === id ? result : null;
  return (
    <div>
      <select value={id} onChange={(e) => setId(Number(e.target.value))}>
        {servers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      {!data ? <p>Chargement…</p> : (
        <>
          <h2>Disponibilité : {data.uptime === null ? '—' : `${data.uptime} %`}</h2>
          {[['CPU', 'cpuUsage', '#38bdf8'], ['RAM', 'ramUsage', '#a78bfa']].map(([label, key, color]) => (
            <article key={key}>
              {label} (%) : {data.metrics.at(-1)?.[key] ?? '—'}
              <svg viewBox="0 0 500 100" width="100%">
                {[0, 50, 100].map((y) => <line key={y} x1="0" x2="500" y1={y} y2={y} stroke="#475569" />)}
                <polyline fill="none" stroke={color} strokeWidth="2"
                  points={data.metrics.map((m: any, i: number) => `${(i * 500) / Math.max(1, data.metrics.length - 1)},${100 - m[key]}`).join(' ')} />
              </svg>
            </article>
          ))}
          <small>50 dernières mesures (une toutes les 30 s)</small>
        </>
      )}
    </div>
  );
}
