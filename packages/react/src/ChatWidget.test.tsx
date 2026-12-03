import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ChatWidget } from './ChatWidget'
import type { ChatbookEvent } from './types'
import { PROPERTY_A } from './test/fixtures'

const fetchMock = vi.fn()

function stubCatalog() {
  fetchMock.mockResolvedValue({ ok: false })
  vi.stubGlobal('fetch', fetchMock)
}

function stubPublishedCatalog() {
  fetchMock.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve([PROPERTY_A]),
  })
  vi.stubGlobal('fetch', fetchMock)
}

describe('ChatWidget', () => {
  it('renderiza o lançador e abre o painel', async () => {
    stubCatalog()
    render(<ChatWidget />)

    const launcher = screen.getByRole('button', { name: 'Abrir assistente' })
    expect(launcher).toBeTruthy()

    fireEvent.click(launcher)
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByText(/Assistente automático/)).toBeTruthy()
    vi.unstubAllGlobals()
  })

  it('fecha o painel pelo botão × e volta ao lançador', async () => {
    stubCatalog()
    render(<ChatWidget />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir assistente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fechar assistente' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Abrir assistente' })).toBeTruthy()
    vi.unstubAllGlobals()
  })

  it('esconde o widget em rotas ocultas', () => {
    stubCatalog()
    render(<ChatWidget pathname="/admin" />)
    expect(screen.queryByRole('button', { name: 'Abrir assistente' })).toBeNull()
    vi.unstubAllGlobals()
  })

  it('aceita hiddenRoutes customizadas', () => {
    stubCatalog()
    render(<ChatWidget pathname="/checkout/step" hiddenRoutes={['/checkout']} />)
    expect(screen.queryByRole('button', { name: 'Abrir assistente' })).toBeNull()
    vi.unstubAllGlobals()
  })

  it('mostra aviso quando o catálogo não está disponível', async () => {
    stubCatalog()
    render(<ChatWidget />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir assistente' }))
    await screen.findByText(/catálogo ainda não foi publicado/i)
    expect(screen.getByPlaceholderText('Catálogo não publicado')).toBeTruthy()
    vi.unstubAllGlobals()
  })

  it('usa brand e chips customizados', async () => {
    stubPublishedCatalog()
    render(<ChatWidget brand="Concierge Casa28" chips={['Só preços']} />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir assistente' }))
    expect(screen.getByText('Concierge Casa28')).toBeTruthy()
    await screen.findByText('Só preços')
    vi.unstubAllGlobals()
  })

  it('emite eventos onEvent (open, chip)', async () => {
    stubPublishedCatalog()
    const events: ChatbookEvent[] = []
    render(<ChatWidget onEvent={(event) => events.push(event)} />)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir assistente' }))
    const chip = await screen.findByText('Ver imóveis')
    fireEvent.click(chip)

    expect(events.map((e) => e.type)).toEqual(['open', 'chip'])
    expect(events[1]!.text).toBe('Ver imóveis')
    expect(events[1]!.at).toBeGreaterThan(0)
    vi.unstubAllGlobals()
  })

  it('aplica intentRules no motor (sinônimo customizado)', async () => {
    stubPublishedCatalog()
    render(
      <ChatWidget intentRules={[{ intent: 'recommend', pattern: '\\balugar\\b' }]} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Abrir assistente' }))
    const input = await screen.findByPlaceholderText('Escreva sua pergunta…')
    fireEvent.change(input, { target: { value: 'quero alugar uma casa' } })
    fireEvent.submit(input.closest('form')!)

    await screen.findByText('quero alugar uma casa')
    // Sem a regra extra cairia em "Não entendi"; com a regra, responde com sugestões
    expect(screen.queryByText(/Não entendi direito/)).toBeNull()
    vi.unstubAllGlobals()
  })
})
