"use client";

import { useCallback, useEffect, useState } from "react";
import { api, qs } from "./api";
import type { Page } from "./types";

type Params = Record<string, string | number | boolean | undefined | null>;

interface Loaded<T> { key: string; value?: T; error?: string }

/** Charge une ressource GET et expose loading / error / reload. */
export function useFetch<T>(path: string | null, params: Params = {}) {
  const url = path ? `${path}${qs(params)}` : null;
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<Loaded<T> | null>(null);
  const key = `${url}#${tick}`;

  useEffect(() => {
    if (!url) return;
    let alive = true;
    api<T>(url)
      .then((value) => alive && setState({ key, value }))
      .catch((e: Error) => alive && setState({ key, error: e.message }));
    return () => {
      alive = false;
    };
  }, [url, key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const loading = !!url && state?.key !== key;
  return {
    data: state?.value,
    error: state?.error,
    loading,
    reload,
  };
}

/** Variante pour les listes paginées { data, meta }. */
export function useList<T>(path: string, params: Params = {}) {
  const r = useFetch<Page<T>>(path, params);
  return { items: r.data?.data ?? [], meta: r.data?.meta, loading: r.loading, error: r.error, reload: r.reload };
}

export function fmtDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fr-FR", { timeZone: "Africa/Tunis", dateStyle: "short", timeStyle: "short" });
}

/** Format court pour les axes de graphique : « 19/12 18:30 ». */
export function fmtShort(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    timeZone: "Africa/Tunis", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  });
}
