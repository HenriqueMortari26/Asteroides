import { normalizeFeed } from '../utils/asteroids';

const FEED_URL = 'https://api.nasa.gov/neo/rest/v1/feed';
const RATE_LIMIT_MESSAGE =
  'Limite de consultas da NASA atingido. Tente mais tarde ou use sua própria chave da API (veja o README).';
const GENERIC_MESSAGE =
  'Não foi possível carregar os asteroides. Verifique sua conexão e tente novamente.';

/** Erro da API da NASA; `status` é o código HTTP ou null em falha de rede. */
export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Busca os asteroides do período (YYYY-MM-DD) e os devolve normalizados.
 * Lança ApiError em resposta não-ok (com status) ou falha de rede (status null).
 * Com `signal` (de um AbortController) a requisição pode ser cancelada; nesse caso
 * o AbortError original é relançado, para não ser confundido com falha de rede.
 */
export async function fetchAsteroids(
  startDate,
  endDate,
  {
    apiKey = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY',
    fetchImpl = fetch,
    signal,
  } = {},
) {
  const params = new URLSearchParams({
    start_date: startDate,
    end_date: endDate,
    api_key: apiKey,
  });
  let res;
  try {
    res = await fetchImpl(`${FEED_URL}?${params}`, { signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError('Falha de rede', null);
  }
  if (!res.ok) throw new ApiError(`HTTP ${res.status}`, res.status);
  try {
    return normalizeFeed(await res.json());
  } catch {
    throw new ApiError('Resposta inválida', res.status);
  }
}

/** Texto em português para exibir ao usuário: 429 tem mensagem própria. */
export function errorMessage(error) {
  return error instanceof ApiError && error.status === 429 ? RATE_LIMIT_MESSAGE : GENERIC_MESSAGE;
}
