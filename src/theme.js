import { createTheme } from '@mui/material/styles'

/**
 * "Estrelas" feitas só com CSS: pequenos pontos (radial-gradient) repetidos
 * sobre um brilho azulado suave no topo da tela. Nenhuma imagem é baixada.
 */
const STARRY_SKY = [
  'radial-gradient(1px 1px at 20px 30px, rgba(255,255,255,0.8), transparent)',
  'radial-gradient(1px 1px at 120px 80px, rgba(255,255,255,0.6), transparent)',
  'radial-gradient(1.5px 1.5px at 200px 150px, rgba(255,255,255,0.7), transparent)',
  'radial-gradient(1px 1px at 60px 190px, rgba(255,255,255,0.5), transparent)',
  'radial-gradient(ellipse at top, rgba(100,181,246,0.12), transparent 60%)',
].join(', ')

/** Tema escuro, com fundo azul-escuro espacial e vermelho-laranja para perigo. */
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#64b5f6' },
    error: { main: '#ff5a3c' },
    background: { default: '#0b1020', paper: '#141a2e' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage: STARRY_SKY,
          // Os 4 pontos se repetem em blocos de 240px; o brilho cobre a tela toda.
          backgroundSize: '240px 240px, 240px 240px, 240px 240px, 240px 240px, 100% 100%',
          backgroundAttachment: 'fixed',
        },
      },
    },
  },
})

export default theme
