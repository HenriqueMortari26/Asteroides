import { Stack, TextField } from '@mui/material'

/**
 * Campo de busca por nome e as duas datas do período.
 * No celular os campos ficam empilhados; a partir de `sm`, lado a lado.
 * `rangeError` (texto ou null) aparece em vermelho abaixo da data inicial.
 */
export default function Filters({
  query,
  onQueryChange,
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  rangeError,
  maxDate,
}) {
  // Props comuns aos dois campos de data: rótulo sempre no alto e sem datas futuras.
  const dateSlotProps = { inputLabel: { shrink: true }, htmlInput: { max: maxDate } }

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
      <TextField
        label="Buscar por nome"
        value={query}
        onChange={event => onQueryChange(event.target.value)}
        fullWidth
      />
      <TextField
        label="Data inicial"
        type="date"
        value={startDate}
        onChange={event => onStartChange(event.target.value)}
        error={Boolean(rangeError)}
        helperText={rangeError}
        slotProps={dateSlotProps}
        fullWidth
      />
      <TextField
        label="Data final"
        type="date"
        value={endDate}
        onChange={event => onEndChange(event.target.value)}
        error={Boolean(rangeError)}
        slotProps={dateSlotProps}
        fullWidth
      />
    </Stack>
  )
}
