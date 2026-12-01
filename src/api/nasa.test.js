import { describe, it, expect, vi } from 'vitest';
import feed from '../test/fixtures/feed.json';
import { fetchAsteroids, errorMessage, ApiError } from './nasa';

const okResponse = { ok: true, status: 200, json: () => Promise.resolve(feed) };

describe('fetchAsteroids', () => {
  it('monta a URL com datas e chave', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(okResponse);
    await fetchAsteroids('2026-11-18', '2026-11-24', { apiKey: 'TESTKEY', fetchImpl });
    const url = String(fetchImpl.mock.calls[0][0]);
    expect(url).toContain('https://api.nasa.gov/neo/rest/v1/feed');
    expect(url).toContain('start_date=2026-11-18');
    expect(url).toContain('end_date=2026-11-24');
    expect(url).toContain('api_key=TESTKEY');
  });

  it('devolve asteroides normalizados', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(okResponse);
    const result = await fetchAsteroids('2026-11-18', '2026-11-24', { apiKey: 'K', fetchImpl });
    expect(result).toHaveLength(3);
  });

  it('429 vira ApiError com status', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 429 });
    const promise = fetchAsteroids('2026-11-18', '2026-11-24', { apiKey: 'K', fetchImpl });
    await expect(promise).rejects.toMatchObject({ status: 429 });
    const error = await promise.catch((e) => e);
    expect(errorMessage(error)).toMatch(/^Limite de consultas da NASA atingido/);
  });

  it('falha de rede vira ApiError', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const promise = fetchAsteroids('2026-11-18', '2026-11-24', { apiKey: 'K', fetchImpl });
    await expect(promise).rejects.toBeInstanceOf(ApiError);
    const error = await promise.catch((e) => e);
    expect(error.status).toBeNull();
    expect(errorMessage(error)).toMatch(/^Não foi possível carregar os asteroides/);
  });
});

describe('fetchAsteroids com cancelamento', () => {
  it('repassa o signal para o fetch', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(okResponse);
    const controller = new AbortController();
    await fetchAsteroids('2026-11-18', '2026-11-24', { apiKey: 'K', fetchImpl, signal: controller.signal });
    expect(fetchImpl.mock.calls[0][1]).toMatchObject({ signal: controller.signal });
  });

  it('cancelamento não vira "falha de rede"', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    const fetchImpl = vi.fn().mockRejectedValue(abortError);
    await expect(
      fetchAsteroids('2026-11-18', '2026-11-24', { apiKey: 'K', fetchImpl }),
    ).rejects.toBe(abortError);
  });
});

describe('errorMessage', () => {
  it('usa o texto genérico para erros que não são ApiError', () => {
    expect(errorMessage(new Error('x'))).toMatch(/^Não foi possível carregar/);
  });
});
