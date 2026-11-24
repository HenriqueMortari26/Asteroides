import { Alert, Button, Skeleton, Stack } from '@mui/material'

const EMPTY_TEXT = 'Nenhum asteroide encontrado com esses filtros.'

/**
 * Mensagem de estado da lista, na ordem de prioridade:
 * carregando (cartões "fantasma"), erro (com botão para tentar de novo) ou lista vazia.
 * Não mostra nada quando há asteroides para exibir.
 */
export default function StatusMessage({ loading, error, empty, onRetry }) {
  if (loading) {
    return (
      <Stack spacing={2} role="status" aria-label="Carregando asteroides">
        <Skeleton variant="rounded" height={120} />
        <Skeleton variant="rounded" height={120} />
        <Skeleton variant="rounded" height={120} />
      </Stack>
    )
  }
  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            Tentar novamente
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }
  if (empty) {
    return <Alert severity="info">{EMPTY_TEXT}</Alert>
  }
  return null
}
