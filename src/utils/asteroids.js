/**
 * @typedef {Object} Asteroid
 * @property {string} id
 * @property {string} name
 * @property {string} date Dia da aproximação (YYYY-MM-DD)
 * @property {number} diameterMinKm
 * @property {number} diameterMaxKm
 * @property {number} missDistanceKm
 * @property {number} missDistanceLunar
 * @property {boolean} isHazardous
 */

/**
 * Converte a resposta do feed da NeoWs em uma lista plana de asteroides.
 * Itens sem `close_approach_data[0]` são ignorados.
 * @param {object} json Resposta da API
 * @returns {Asteroid[]}
 */
export function normalizeFeed(json) {
  const byDay = json?.near_earth_objects ?? {}
  const result = []
  for (const [date, items] of Object.entries(byDay)) {
    for (const item of items ?? []) {
      const approach = item.close_approach_data?.[0]
      if (!approach) continue
      const km = item.estimated_diameter.kilometers
      result.push({
        id: item.id,
        name: item.name,
        date,
        diameterMinKm: km.estimated_diameter_min,
        diameterMaxKm: km.estimated_diameter_max,
        missDistanceKm: Number(approach.miss_distance.kilometers),
        missDistanceLunar: Number(approach.miss_distance.lunar),
        isHazardous: item.is_potentially_hazardous_asteroid,
      })
    }
  }
  return result
}

/**
 * Filtra por nome (substring, sem diferenciar maiúsculas, com trim) e por periculosidade.
 * @param {Asteroid[]} list
 * @param {{ query: string, onlyHazardous: boolean }} filters
 * @returns {Asteroid[]}
 */
export function filterAsteroids(list, { query, onlyHazardous }) {
  const q = (query ?? '').trim().toLowerCase()
  return list.filter(
    a => (!onlyHazardous || a.isHazardous) && (q === '' || a.name.toLowerCase().includes(q)),
  )
}

/**
 * Agrupa por dia (mais recente primeiro); dentro do dia, mais próximo primeiro.
 * @param {Asteroid[]} list
 * @returns {{ date: string, asteroids: Asteroid[] }[]}
 */
export function groupByDay(list) {
  const map = new Map()
  for (const a of list) {
    if (!map.has(a.date)) map.set(a.date, [])
    map.get(a.date).push(a)
  }
  return [...map.keys()]
    .sort()
    .reverse()
    .map(date => ({
      date,
      asteroids: map.get(date).slice().sort((a, b) => a.missDistanceKm - b.missDistanceKm),
    }))
}
