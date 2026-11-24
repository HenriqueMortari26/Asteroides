const DAY_MS = 86400000
const MAX_DAYS = 7

/** Mensagens de erro de período (textos fixos). */
export const RANGE_ERRORS = {
  missing: 'Escolha a data inicial e a data final.',
  order: 'A data inicial não pode ser depois da data final.',
  future: 'Não é possível escolher datas futuras.',
  tooLong: 'O período máximo é de 7 dias (limite da API da NASA).',
}

/** Converte um Date em 'YYYY-MM-DD' usando a data local. */
export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Converte 'YYYY-MM-DD' em Date à meia-noite local. */
export function parseISODate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Período padrão: hoje e os 6 dias anteriores (7 dias no total). */
export function getDefaultRange(today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (MAX_DAYS - 1))
  return { startDate: toISODate(start), endDate: toISODate(today) }
}

/**
 * Valida o período. Retorna null se válido, ou um texto de RANGE_ERRORS.
 * Ordem: missing, order, future, tooLong.
 */
export function validateRange(startDate, endDate, today = new Date()) {
  if (!startDate || !endDate) return RANGE_ERRORS.missing
  const start = parseISODate(startDate)
  const end = parseISODate(endDate)
  if (start > end) return RANGE_ERRORS.order
  const todayISO = toISODate(today)
  if (startDate > todayISO || endDate > todayISO) return RANGE_ERRORS.future
  const days = Math.round((end - start) / DAY_MS) + 1
  if (days > MAX_DAYS) return RANGE_ERRORS.tooLong
  return null
}

/** Rótulo do dia, ex.: 'Terça, 24/11/2026'. */
export function formatDayLabel(isoDate) {
  const date = parseISODate(isoDate)
  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(date)
  const [y, m, d] = isoDate.split('-')
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1).replace(/-feira$/, '')}, ${d}/${m}/${y}`
}
