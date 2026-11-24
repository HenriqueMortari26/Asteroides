import { Box, Grid, Typography } from '@mui/material'
import AsteroidCard from './AsteroidCard.jsx'
import { formatDayLabel } from '../utils/dates'
import { formatAsteroidCount } from '../utils/format'

/**
 * Um dia da lista: cabeçalho com a data e a quantidade, e os cartões em grade
 * (1 coluna no celular, 2 em telas `sm`, 3 a partir de `md`).
 */
export default function DayGroup({ date, asteroids }) {
  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
        {formatDayLabel(date)} · {formatAsteroidCount(asteroids.length)}
      </Typography>
      <Grid container spacing={2}>
        {asteroids.map(asteroid => (
          <Grid key={asteroid.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <AsteroidCard asteroid={asteroid} />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
