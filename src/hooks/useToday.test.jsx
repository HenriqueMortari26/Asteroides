import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useToday } from './useToday';

describe('useToday', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('devolve a data de hoje (local)', () => {
    vi.useFakeTimers({ now: new Date(2026, 10, 24, 10, 0) });
    const { result } = renderHook(() => useToday());
    expect(result.current).toBe('2026-11-24');
  });

  it('vira o dia sozinho depois da meia-noite', () => {
    vi.useFakeTimers({ now: new Date(2026, 10, 24, 23, 59) });
    const { result } = renderHook(() => useToday());
    act(() => vi.advanceTimersByTime(2 * 60 * 1000));
    expect(result.current).toBe('2026-11-25');
    // E continua virando nos dias seguintes.
    act(() => vi.advanceTimersByTime(24 * 60 * 60 * 1000));
    expect(result.current).toBe('2026-11-26');
  });

  it('atualiza ao voltar para o app (timers podem ser pausados no celular)', () => {
    vi.useFakeTimers({ now: new Date(2026, 10, 24, 22, 0) });
    const { result } = renderHook(() => useToday());
    vi.setSystemTime(new Date(2026, 10, 25, 8, 0)); // relógio andou sem o timer disparar
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(result.current).toBe('2026-11-25');
  });
});
