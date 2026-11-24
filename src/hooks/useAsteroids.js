import { useEffect, useState } from 'react';
import { fetchAsteroids, errorMessage } from '../api/nasa.js';

/**
 * Busca os asteroides do período. Com `enabled` false não busca e mantém o estado anterior.
 * `retry` refaz a busca do mesmo período.
 */
export function useAsteroids(startDate, endDate, { enabled }) {
  const [state, setState] = useState({ asteroids: [], loading: enabled, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    // oxlint-disable-next-line react/set-state-in-effect -- marca carregando ao iniciar uma busca nova
    setState((s) => ({ ...s, loading: true, error: null }));
    fetchAsteroids(startDate, endDate)
      .then((asteroids) => {
        if (!cancelled) setState({ asteroids, loading: false, error: null });
      })
      .catch((err) => {
        if (!cancelled) setState((s) => ({ ...s, loading: false, error: errorMessage(err) }));
      });
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, enabled, attempt]);

  // Período inválido: nunca "carregando", mesmo que a última busca não tenha terminado.
  return { ...state, loading: enabled && state.loading, retry: () => setAttempt((n) => n + 1) };
}
