import { describe, expect, it, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useChatbook } from './useChatbook'

// Mock do fetch para o useCatalog
const fetchMock = vi.fn()

describe('useChatbook', () => {
  it('começa indisponível enquanto o catálogo não carrega', async () => {
    fetchMock.mockResolvedValue({ ok: false })
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useChatbook())
    expect(result.current.unavailable).toBe(true)

    await act(async () => {
      await Promise.resolve()
    })
    expect(result.current.unavailable).toBe(true)
    expect(result.current.catalogSource).toBe('unavailable')
    vi.unstubAllGlobals()
  })

  it('envia mensagem e recebe resposta do motor', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    })
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useChatbook())
    await act(async () => {
      await Promise.resolve()
    })

    expect(result.current.unavailable).toBe(true) // catálogo vazio = modo aviso
    expect(result.current.messages).toHaveLength(0)

    // Mesmo com catálogo vazio, send funciona e registra a mensagem
    act(() => {
      result.current.send('oi')
    })
    expect(result.current.messages).toHaveLength(2)
    expect(result.current.messages[0]!.role).toBe('user')
    expect(result.current.messages[1]!.role).toBe('bot')
    vi.unstubAllGlobals()
  })

  it('aplica cooldown de 300ms entre envios', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: () => Promise.resolve([]) })
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useChatbook())
    await act(async () => {
      await Promise.resolve()
    })

    act(() => {
      result.current.send('oi')
    })
    act(() => {
      result.current.send('de novo')
    })
    // Segundo envio dentro do cooldown é ignorado
    expect(result.current.messages).toHaveLength(2)
    vi.unstubAllGlobals()
  })

  it('reset limpa as mensagens', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: () => Promise.resolve([]) })
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useChatbook())
    await act(async () => {
      await Promise.resolve()
    })

    act(() => {
      result.current.send('oi')
    })
    expect(result.current.messages).toHaveLength(2)

    act(() => {
      result.current.reset()
    })
    expect(result.current.messages).toHaveLength(0)
    vi.unstubAllGlobals()
  })
})
