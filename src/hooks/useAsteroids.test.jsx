import { renderHook, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchAsteroids, ApiError, errorMessage } from '../api/nasa.js';
import { normalizeFeed } from '../utils/asteroids';
import feed from '../test/fixtures/feed.json';
import { useAsteroids } from './useAsteroids';

vi.mock('../api/nasa.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchAsteroids: vi.fn(),
}));

const list = normalizeFeed(feed);

describe('useAsteroids', () => {
  beforeEach(() => {
    fetchAsteroids.mockReset();
  });

  it('carrega e devolve a lista', async () => {
    fetchAsteroids.mockResolvedValue(list);
    const { result } = renderHook(() =>
      useAsteroids('2026-01-01', '2026-01-03', { enabled: true }),
    );
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.asteroids).toHaveLength(3);
    expect(result.current.error).toBeNull();
  });

  it('erro vira mensagem e retry busca de novo', async () => {
    fetchAsteroids.mockRejectedValueOnce(new ApiError('HTTP 429', 429));
    fetchAsteroids.mockResolvedValueOnce(list);
    const { result } = renderHook(() =>
      useAsteroids('2026-01-01', '2026-01-03', { enabled: true }),
    );
    await waitFor(() =>
      expect(result.current.error).toBe(errorMessage(new ApiError('x', 429))),
    );
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.asteroids).toHaveLength(3));
    expect(result.current.error).toBeNull();
    expect(fetchAsteroids).toHaveBeenCalledTimes(2);
  });

  it('trocar o período cancela a requisição anterior', async () => {
    fetchAsteroids.mockReturnValueOnce(new Promise(() => {})); // nunca responde
    fetchAsteroids.mockResolvedValueOnce(list);
    const { result, rerender } = renderHook(
      ({ end }) => useAsteroids('2026-01-01', end, { enabled: true }),
      { initialProps: { end: '2026-01-03' } },
    );
    const firstSignal = fetchAsteroids.mock.calls[0][2].signal;
    expect(firstSignal.aborted).toBe(false);
    rerender({ end: '2026-01-04' });
    expect(firstSignal.aborted).toBe(true);
    await waitFor(() => expect(result.current.asteroids).toHaveLength(3));
  });

  it('não busca quando enabled é false', () => {
    const { result } = renderHook(() =>
      useAsteroids('2026-01-03', '2026-01-01', { enabled: false }),
    );
    expect(fetchAsteroids).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });
});
