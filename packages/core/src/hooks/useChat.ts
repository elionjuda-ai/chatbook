import { useCallback, useReducer, useRef } from 'react'
import type { ChatMessage, ChatSlots, PublicProperty } from '../types/chat'
import { uid } from '../utils/format'
import { answer } from '../engine'
import type { EngineOptions } from '../engine'

export interface ChatState {
  messages: ChatMessage[]
  slots: ChatSlots
  updatedAt: number
}

export type ChatEvent =
  | { type: 'SEND'; message: ChatMessage }
  | { type: 'BOT_REPLY'; messages: ChatMessage[]; slots: ChatSlots }
  | { type: 'RESET' }

export const initialChatState: ChatState = { messages: [], slots: {}, updatedAt: 0 }

export function chatReducer(state: ChatState, event: ChatEvent): ChatState {
  switch (event.type) {
    case 'SEND':
      return {
        ...state,
        messages: [...state.messages, event.message],
        updatedAt: event.message.createdAt,
      }
    case 'BOT_REPLY':
      return {
        ...state,
        messages: [...state.messages, ...event.messages],
        slots: { ...state.slots, ...event.slots },
        updatedAt: event.messages.at(-1)?.createdAt ?? state.updatedAt,
      }
    case 'RESET':
      return initialChatState
  }
}

/** Opções do useChat: passadas direto ao motor em cada envio. */
export type UseChatOptions = EngineOptions

export function useChat(catalog: PublicProperty[], options: UseChatOptions = {}) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState)
  const slotsRef = useRef(state.slots)
  slotsRef.current = state.slots
  // Mantém send estável (deps só catalog) enquanto usa as opções mais recentes.
  const optionsRef = useRef(options)
  optionsRef.current = options

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim().slice(0, 500)
      if (!trimmed) return
      const createdAt = Date.now()
      dispatch({
        type: 'SEND',
        message: { id: uid('msg'), role: 'user', text: trimmed, createdAt },
      })
      const result = answer(trimmed, slotsRef.current, catalog, new Date(), optionsRef.current)
      dispatch({ type: 'BOT_REPLY', messages: result.messages, slots: result.slots })
    },
    [catalog],
  )

  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])

  return { messages: state.messages, slots: state.slots, send, reset }
}
