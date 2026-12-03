import type { PublicProperty } from '@chatbook/core'
import { formatCurrency, isPositiveNumber } from '@chatbook/core'
import type { PropertySuggestionProps } from './types'

export function PropertySuggestion({ property, whatsappUrl, propertyHref, LinkComponent }: PropertySuggestionProps) {
  const rate = property.pricingMode === 'package' ? property.packageRate : property.dailyRate
  const price = isPositiveNumber(rate) ? formatCurrency(rate) : 'Valor não informado'
  const href = propertyHref?.(property.slug)

  return (
    <div className="chatbook-property">
      {property.imageUrl && (
        <img
          className="chatbook-property-image"
          src={property.imageUrl}
          alt={property.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      )}
      <div className="chatbook-property-body">
        <strong>{property.name}</strong>
        <span className="chatbook-small chatbook-muted">{property.location || 'Serra da Canastra'}</span>
        <span className="chatbook-property-price">{price}</span>
        <div className="chatbook-property-actions">
          {href && LinkComponent ? (
            <LinkComponent className="chatbook-link" to={href}>
              Ver imóvel
            </LinkComponent>
          ) : href ? (
            <a className="chatbook-link" href={href}>
              Ver imóvel
            </a>
          ) : null}
          <a className="chatbook-wa" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
