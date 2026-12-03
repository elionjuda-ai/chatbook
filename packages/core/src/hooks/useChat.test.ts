import { describe, expect, it } from 'vitest'
import { chatReducer, initialChatState } from './useChat'

describe('chatReducer', () => {
  it('RESET limpa mensagens e slots', () => {
    const state = {
      messages: [{ id: 'm', role: 'bot' as const, text: 'oi', createdAt: 1 }],
      slots: { guests: 6 },
      updatedAt: 2,
    }
    expect(chatReducer(state, { type: 'RESET' })).toEqual(initialChatState)
  })

  it('BOT_REPLY acumula slots e mensagens', () => {
    const reply = { id: 'b', role: 'bot' as const, text: 'Olá', createdAt: 3 }
    const next = chatReducer(initialChatState, {
      type: 'BOT_REPLY',
      messages: [reply],
      slots: { guests: 4 },
    })
    expect(next.slots).toEqual({ guests: 4 })
    expect(next.messages).toEqual([reply])
    expect(next.updatedAt).toBe(3)
  })

  it('SEND registra a mensagem do visitante', () => {
    const message = { id: 'u', role: 'user' as const, text: 'oi', createdAt: 5 }
    expect(chatReducer(initialChatState, { type: 'SEND', message }).messages).toEqual([message])
  })
})
