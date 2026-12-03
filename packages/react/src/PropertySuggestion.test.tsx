import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PropertySuggestion } from './PropertySuggestion'
import { PROPERTY_A, PROPERTY_B } from './test/fixtures'

describe('PropertySuggestion', () => {
  it('exibe nome, local e preço da diária', () => {
    render(<PropertySuggestion property={PROPERTY_A} whatsappUrl="https://wa.me/5516997643663" />)
    expect(screen.getByText('Casa da Pedra')).toBeTruthy()
    expect(screen.getByText('Serra da Canastra')).toBeTruthy()
    expect(screen.getByText(/R\$\s*450/)).toBeTruthy()
    expect(screen.getByText('WhatsApp')).toBeTruthy()
  })

  it('exibe preço do pacote quando o modo é package', () => {
    render(<PropertySuggestion property={PROPERTY_B} whatsappUrl="https://wa.me/5537988887777" />)
    expect(screen.getByText(/R\$\s*5\.?000/)).toBeTruthy()
  })

  it('exibe valor padrão quando não há preço', () => {
    const semPreco = { ...PROPERTY_A, dailyRate: undefined }
    render(<PropertySuggestion property={semPreco} whatsappUrl="https://wa.me/5516997643663" />)
    expect(screen.getByText('Valor não informado')).toBeTruthy()
  })

  it('renderiza link interno quando propertyHref é fornecido', () => {
    render(
      <PropertySuggestion
        property={PROPERTY_A}
        whatsappUrl="https://wa.me/5516997643663"
        propertyHref={(slug) => `/imovel/${slug}`}
      />,
    )
    const link = screen.getByText('Ver imóvel').closest('a')
    expect(link?.getAttribute('href')).toBe('/imovel/casa-da-pedra')
  })

  it('não renderiza link interno sem propertyHref', () => {
    render(<PropertySuggestion property={PROPERTY_A} whatsappUrl="https://wa.me/5516997643663" />)
    expect(screen.queryByText('Ver imóvel')).toBeNull()
  })

  it('usa o LinkComponent quando fornecido', () => {
    function FakeLink({ to, children }: { to: string; children: React.ReactNode }) {
      return <a href={to} data-testid="router-link">{children}</a>
    }
    render(
      <PropertySuggestion
        property={PROPERTY_A}
        whatsappUrl="https://wa.me/5516997643663"
        propertyHref={(slug) => `/imovel/${slug}`}
        LinkComponent={FakeLink}
      />,
    )
    const link = screen.getByTestId('router-link')
    expect(link.getAttribute('href')).toBe('/imovel/casa-da-pedra')
  })
})
