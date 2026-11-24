import { describe, it, expect } from 'vitest'
import { formatKm, formatDiameter, formatLunar, formatAsteroidCount, formatHazardousCount } from './format'

describe('format', () => {
  it('formatKm', () => expect(formatKm(4512330.4)).toBe('4.512.330 km'))
  it('formatDiameter', () => expect(formatDiameter(0.1234, 0.2711)).toBe('Ø 0,12 – 0,27 km'))
  it('formatDiameter: asteroide pequeno não vira 0,00', () =>
    expect(formatDiameter(0.0035, 0.0079)).toBe('Ø 0,0035 – 0,0079 km'))
  it('formatDiameter: 2 algarismos significativos', () =>
    expect(formatDiameter(1.5, 2.25)).toBe('Ø 1,5 – 2,3 km'))
  it('formatLunar', () => expect(formatLunar(11.734)).toBe('≈ 11,7× a distância da Lua'))
  it('formatAsteroidCount: singular e plural', () => {
    expect(formatAsteroidCount(1)).toBe('1 asteroide')
    expect(formatAsteroidCount(3)).toBe('3 asteroides')
    expect(formatAsteroidCount(0)).toBe('0 asteroides')
  })
  it('formatHazardousCount: singular e plural', () => {
    expect(formatHazardousCount(1)).toBe('⚠ 1 perigoso')
    expect(formatHazardousCount(2)).toBe('⚠ 2 perigosos')
    expect(formatHazardousCount(0)).toBe('⚠ 0 perigosos')
  })
})
