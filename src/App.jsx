import { useState } from 'react'
import { Container } from '@mui/material'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import SummaryChips from './components/SummaryChips.jsx'
import DayGroup from './components/DayGroup.jsx'
import StatusMessage from './components/StatusMessage.jsx'
import { useAsteroids } from './hooks/useAsteroids.js'
import { useToday } from './hooks/useToday.js'
import { getDefaultRange, validateRange } from './utils/dates'
import { filterAsteroids, groupByDay } from './utils/asteroids'

/**
 * Componente raiz: guarda os filtros, busca os asteroides do período
 * (só quando o período é válido) e monta a tela.
 */
export default function App() {
  const [{ startDate, endDate }, setRange] = useState(() => getDefaultRange())
  const [query, setQuery] = useState('')
  const [onlyHazardous, setOnlyHazardous] = useState(false)
  // "Hoje" que vira sozinho à meia-noite: impede escolher datas futuras no calendário.
  const maxDate = useToday()

  const rangeError = validateRange(startDate, endDate)
  const { asteroids, loading, error, retry } = useAsteroids(startDate, endDate, {
    enabled: !rangeError,
  })

  // O resumo e a lista usam a lista já filtrada.
  const visible = filterAsteroids(asteroids, { query, onlyHazardous })
  const groups = groupByDay(visible)
  const hazardousCount = visible.filter(asteroid => asteroid.isHazardous).length
  const showList = !loading && !error

  return (
    <Container
      maxWidth="lg"
      sx={{
        // Espaço extra para o entalhe e a barra de gestos do celular (APK).
        pt: 'calc(24px + env(safe-area-inset-top))',
        pb: 'calc(24px + env(safe-area-inset-bottom))',
      }}
    >
      <Header />
      <Filters
        query={query}
        onQueryChange={setQuery}
        startDate={startDate}
        endDate={endDate}
        onStartChange={value => setRange(range => ({ ...range, startDate: value }))}
        onEndChange={value => setRange(range => ({ ...range, endDate: value }))}
        rangeError={rangeError}
        maxDate={maxDate}
      />
      {showList && (
        <SummaryChips
          total={visible.length}
          hazardous={hazardousCount}
          onlyHazardous={onlyHazardous}
          onToggleHazardous={() => setOnlyHazardous(on => !on)}
        />
      )}
      {/* Com período inválido, só a mensagem do período aparece (nada de erro ou "vazio" antigo). */}
      {!rangeError && (
        <StatusMessage loading={loading} error={error} empty={groups.length === 0} onRetry={retry} />
      )}
      {showList &&
        groups.map(group => (
          <DayGroup key={group.date} date={group.date} asteroids={group.asteroids} />
        ))}
    </Container>
  )
}
