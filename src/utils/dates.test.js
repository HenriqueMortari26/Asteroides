import { describe, it, expect } from 'vitest'
import {
  toISODate,
  parseISODate,
  getDefaultRange,
  validateRange,
  formatDayLabel,
  RANGE_ERRORS,
} from './dates'

const today = new Date(2026, 10, 24, 23, 30) // 23h30 local

describe('dates', () => {
  it('toISODate usa a data local', () => expect(toISODate(today)).toBe('2026-11-24'))
  it('parseISODate retorna meia-noite local', () => {
    const d = parseISODate('2026-11-24')
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 10, 24, 0])
  })
  it('período padrão = hoje e 6 dias antes', () =>
    expect(getDefaultRange(today)).toEqual({ startDate: '2026-11-18', endDate: '2026-11-24' }))
  it('período padrão atravessa o mês', () =>
    expect(getDefaultRange(new Date(2026, 11, 3))).toEqual({ startDate: '2026-11-27', endDate: '2026-12-03' }))
  it('aceita 7 dias', () => expect(validateRange('2026-11-18', '2026-11-24', today)).toBeNull())
  it('aceita 1 dia', () => expect(validateRange('2026-11-24', '2026-11-24', today)).toBeNull())
  it('recusa 8 dias', () => expect(validateRange('2026-11-17', '2026-11-24', today)).toBe(RANGE_ERRORS.tooLong))
  it('recusa início depois do fim', () => expect(validateRange('2026-11-24', '2026-11-20', today)).toBe(RANGE_ERRORS.order))
  it('recusa data futura', () => expect(validateRange('2026-11-20', '2026-11-25', today)).toBe(RANGE_ERRORS.future))
  it('recusa início futuro', () => expect(validateRange('2026-11-25', '2026-11-25', today)).toBe(RANGE_ERRORS.future))
  it('recusa vazio', () => expect(validateRange('', '2026-11-24', today)).toBe(RANGE_ERRORS.missing))
  it('rótulo do dia sem erro de fuso', () => expect(formatDayLabel('2026-11-24')).toBe('Terça, 24/11/2026'))
})
