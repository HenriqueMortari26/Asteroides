import { Card, CardContent, Chip, Typography } from '@mui/material'
import { formatDiameter, formatKm, formatLunar } from '../utils/format'

/** Cartão de um asteroide. Os perigosos ganham borda vermelha e um selo de aviso. */
export default function AsteroidCard({ asteroid }) {
  const { name, diameterMinKm, diameterMaxKm, missDistanceKm, missDistanceLunar, isHazardous } =
    asteroid

  return (
    <Card
      variant="outlined"
      sx={{ height: '100%', borderColor: isHazardous ? 'error.main' : undefined }}
    >
      <CardContent>
        <Typography variant="h6" component="h3" gutterBottom>
          {name}
        </Typography>
        {isHazardous && (
          <Chip label="⚠ Potencialmente perigoso" color="error" size="small" sx={{ mb: 1 }} />
        )}
        <Typography variant="body2">{formatDiameter(diameterMinKm, diameterMaxKm)}</Typography>
        <Typography variant="body2">Distância: {formatKm(missDistanceKm)}</Typography>
        <Typography variant="body2" color="text.secondary">
          {formatLunar(missDistanceLunar)}
        </Typography>
      </CardContent>
    </Card>
  )
}
