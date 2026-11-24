import { Box, Typography } from '@mui/material'

/** Cabeçalho com o título do app e uma linha explicando de onde vêm os dados. */
export default function Header() {
  return (
    <Box component="header" sx={{ mb: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2.125rem' } }}>
        ☄ Asteroides próximos da Terra
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Objetos que passam perto do nosso planeta, segundo a NASA (NeoWs).
      </Typography>
    </Box>
  )
}
