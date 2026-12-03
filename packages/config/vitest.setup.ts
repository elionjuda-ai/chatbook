import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Node >= 22 tem um `localStorage` global próprio (desabilitado sem
// --localstorage-file). O populateGlobal do vitest 1.x vê a chave existente no
// global do Node e pula a cópia do localStorage do jsdom, deixando `undefined`.
// Instalamos manualmente o storage do jsdom (ou um polyfill em memória).
interface JSDomHolder {
  jsdom?: { window: { localStorage: Storage } }
}
const holder = globalThis as unknown as JSDomHolder
const current = globalThis.localStorage as Storage | undefined
if (typeof current?.getItem !== 'function') {
  const storage = holder.jsdom?.window.localStorage ?? new Map<string, string>()
  const memory = storage instanceof Map ? storage : null
  Object.defineProperty(globalThis, 'localStorage', {
    value: memory
      ? {
          getItem: (key: string) => memory.get(key) ?? null,
          setItem: (key: string, value: string) => void memory.set(key, String(value)),
          removeItem: (key: string) => void memory.delete(key),
          clear: () => memory.clear(),
          key: (index: number) => [...memory.keys()][index] ?? null,
          get length() {
            return memory.size
          },
        }
      : storage,
    configurable: true,
  })
}

afterEach(() => {
  cleanup()
})
