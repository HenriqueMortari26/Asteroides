import { describe, it, expect } from 'vitest'
import feed from '../test/fixtures/feed.json'
import { normalizeFeed, filterAsteroids, groupByDay } from './asteroids'

const list = normalizeFeed(feed)

describe('asteroids', () => {
  it('normaliza o feed e ignora itens sem aproximação', () => {
    expect(list).toHaveLength(3)
    expect(list.find(a => a.name === '(2021 GT2)')).toMatchObject({ date: '2026-11-24', isHazardous: true, missDistanceKm: expect.any(Number) })
  })
  it('busca ignora maiúsculas, espaços e aceita parênteses', () => {
    expect(filterAsteroids(list, { query: '  2021 gt', onlyHazardous: false }).map(a => a.name)).toEqual(['(2021 GT2)'])
    expect(filterAsteroids(list, { query: '(2021', onlyHazardous: false })).toHaveLength(1)
  })
  it('busca vazia devolve tudo', () => expect(filterAsteroids(list, { query: '', onlyHazardous: false })).toHaveLength(3))
  it('filtra só perigosos', () => {
    const res = filterAsteroids(list, { query: '', onlyHazardous: true })
    expect(res).toHaveLength(1)
    expect(res.every(a => a.isHazardous)).toBe(true)
  })
  it('agrupa: dia mais recente primeiro, mais próximo primeiro', () => {
    const groups = groupByDay(list)
    expect(groups.map(g => g.date)).toEqual(['2026-11-24', '2026-11-23'])
    const d = groups[0].asteroids.map(a => a.missDistanceKm)
    expect(d).toHaveLength(2)
    expect(d).toEqual([...d].sort((a, b) => a - b))
  })
  it('lista vazia não gera grupos', () => expect(groupByDay([])).toEqual([]))
})
