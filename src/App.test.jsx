import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'
import feed from './test/fixtures/feed.json'
import { normalizeFeed } from './utils/asteroids'
import { RANGE_ERRORS, parseISODate, toISODate } from './utils/dates'
import { fetchAsteroids, ApiError } from './api/nasa.js'

// Só a chamada de rede é falsa; errorMessage e ApiError continuam reais.
vi.mock('./api/nasa.js', async importOriginal => ({
  ...(await importOriginal()),
  fetchAsteroids: vi.fn(),
}))

const EMPTY_TEXT = 'Nenhum asteroide encontrado com esses filtros.'

beforeEach(() => {
  fetchAsteroids.mockReset()
  fetchAsteroids.mockResolvedValue(normalizeFeed(feed))
})

describe('App', () => {
  it('mostra o título', async () => {
    render(<App />)
    expect(screen.getByText(/Asteroides próximos da Terra/)).toBeInTheDocument()
    await screen.findByText('(2021 GT2)')
  })

  it('mostra asteroides agrupados com aviso de perigo', async () => {
    render(<App />)
    expect(await screen.findByText('(2021 GT2)')).toBeInTheDocument()
    expect(screen.getAllByText('⚠ Potencialmente perigoso')).toHaveLength(1)
    expect(screen.getByText(/Terça, 24\/11\/2026/)).toBeInTheDocument()
    expect(screen.getByText(/Segunda, 23\/11\/2026 · 1 asteroide$/)).toBeInTheDocument()
    expect(screen.getByText('3 asteroides')).toBeInTheDocument()
  })

  it('busca filtra pelo nome', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('(2021 GT2)')
    const search = screen.getByLabelText('Buscar por nome')

    await user.type(search, 'gt2')
    expect(screen.getByText('(2021 GT2)')).toBeInTheDocument()
    expect(screen.queryByText('(2008 AB3)')).not.toBeInTheDocument()
    expect(screen.queryByText('433 Eros')).not.toBeInTheDocument()

    await user.clear(search)
    await user.type(search, 'zzz')
    expect(screen.getByText(EMPTY_TEXT)).toBeInTheDocument()
  })

  it('chip de perigosos filtra', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('(2021 GT2)')
    const chip = screen.getByRole('button', { name: /perigoso/ })
    expect(chip).toHaveTextContent(/^⚠ 1 perigoso$/)
    expect(chip).toHaveAttribute('aria-pressed', 'false')

    await user.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('(2021 GT2)')).toBeInTheDocument()
    expect(screen.queryByText('(2008 AB3)')).not.toBeInTheDocument()
    expect(screen.queryByText('433 Eros')).not.toBeInTheDocument()
  })

  it('período inválido mostra erro e não busca', async () => {
    render(<App />)
    await screen.findByText('(2021 GT2)')
    const calls = fetchAsteroids.mock.calls.length

    const end = parseISODate(screen.getByLabelText('Data final').value)
    const tenDaysBefore = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 10)
    fireEvent.change(screen.getByLabelText('Data inicial'), {
      target: { value: toISODate(tenDaysBefore) },
    })

    expect(screen.getByText(RANGE_ERRORS.tooLong)).toBeInTheDocument()
    expect(fetchAsteroids).toHaveBeenCalledTimes(calls)
  })

  it('erro da API mostra mensagem e botão', async () => {
    fetchAsteroids.mockRejectedValue(new ApiError('HTTP 500', 500))
    render(<App />)
    expect(await screen.findByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument()
    expect(
      screen.getByText('Não foi possível carregar os asteroides. Verifique sua conexão e tente novamente.'),
    ).toBeInTheDocument()
  })

  it('período inválido esconde o erro da API e o botão de tentar novamente', async () => {
    fetchAsteroids.mockRejectedValue(new ApiError('HTTP 500', 500))
    render(<App />)
    await screen.findByRole('button', { name: 'Tentar novamente' })

    const end = parseISODate(screen.getByLabelText('Data final').value)
    const tenDaysBefore = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 10)
    fireEvent.change(screen.getByLabelText('Data inicial'), {
      target: { value: toISODate(tenDaysBefore) },
    })

    expect(screen.getByText(RANGE_ERRORS.tooLong)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeInTheDocument()
    expect(screen.queryByText(EMPTY_TEXT)).not.toBeInTheDocument()
  })
})
