const fmt = (n, digits) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)

const sig2 = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 2 })

/**
 * Distância em km sem casas decimais, ex.: "4.512.330 km".
 * @param {number} n
 * @returns {string}
 */
export function formatKm(n) {
  return `${fmt(n, 0)} km`
}

/**
 * Faixa de diâmetro em km com 2 algarismos significativos, para asteroides pequenos
 * não virarem "0,00", ex.: "Ø 0,12 – 0,27 km" ou "Ø 0,0035 – 0,0079 km".
 * @param {number} min
 * @param {number} max
 * @returns {string}
 */
export function formatDiameter(min, max) {
  return `Ø ${sig2.format(min)} – ${sig2.format(max)} km`
}

/**
 * Distância em distâncias lunares com 1 casa, ex.: "≈ 11,7× a distância da Lua".
 * @param {number} n
 * @returns {string}
 */
export function formatLunar(n) {
  return `≈ ${fmt(n, 1)}× a distância da Lua`
}

/**
 * Quantidade de asteroides com singular/plural, ex.: "1 asteroide", "3 asteroides".
 * @param {number} n
 * @returns {string}
 */
export function formatAsteroidCount(n) {
  return n === 1 ? '1 asteroide' : `${n} asteroides`
}

/**
 * Quantidade de perigosos com singular/plural, ex.: "⚠ 1 perigoso", "⚠ 2 perigosos".
 * @param {number} n
 * @returns {string}
 */
export function formatHazardousCount(n) {
  return n === 1 ? '⚠ 1 perigoso' : `⚠ ${n} perigosos`
}
