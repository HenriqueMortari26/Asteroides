import { Chip, Stack } from '@mui/material'
import { formatAsteroidCount, formatHazardousCount } from '../utils/format'

/**
 * Resumo da lista: total de asteroides e um chip clicável que liga/desliga
 * o filtro "só perigosos" (preenchido quando ativo, contornado quando não).
 */
export default function SummaryChips({ total, hazardous, onlyHazardous, onToggleHazardous }) {
  return (
    <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap' }}>
      <Chip label={formatAsteroidCount(total)} />
      <Chip
        label={formatHazardousCount(hazardous)}
        color="error"
        variant={onlyHazardous ? 'filled' : 'outlined'}
        onClick={onToggleHazardous}
        aria-pressed={onlyHazardous}
      />
    </Stack>
  )
}
