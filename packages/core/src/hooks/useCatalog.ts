import { useEffect, useState } from 'react'
import type { PublicProperty } from '../types/chat'
import { parsePublicCatalog } from '../publicCatalog'

export interface CatalogState {
  catalog: PublicProperty[]
  source: 'published' | 'unavailable'
  loading: boolean
}

/** Carrega o catálogo publicado. Sem fallback para o seed — ausência vira modo aviso. */
export function useCatalog(url = '/catalog.json'): CatalogState {
  const [state, setState] = useState<CatalogState>({ catalog: [], source: 'unavailable', loading: true })

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const response = await fetch(url)
        if (!response.ok) throw new Error('catalog unavailable')
        const catalog = parsePublicCatalog(await response.json())
        if (active) setState({ catalog, source: 'published', loading: false })
      } catch {
        if (active) setState({ catalog: [], source: 'unavailable', loading: false })
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [url])

  return state
}
