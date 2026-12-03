// Fixtures compartilhadas para testes do @chatbook/react
import type { PublicProperty } from '@chatbook/core'

export const PROPERTY_A: PublicProperty = {
  id: 'casa-da-pedra',
  name: 'Casa da Pedra',
  slug: 'casa-da-pedra',
  location: 'Serra da Canastra',
  shortDescription: 'Casa rústica com vista',
  description: 'Casa de pedra.',
  capacity: 2,
  bedrooms: 1,
  bathrooms: 1,
  amenities: ['piscina', 'lareira'],
  imageUrl: '/img/casa-pedra.jpg',
  pricingMode: 'daily',
  dailyRate: 450,
  availableDates: [{ start: '2026-12-01', end: '2026-12-31' }],
  unavailableDates: [],
  whatsappNumber: '5516997643663',
  active: true,
}

export const PROPERTY_B: PublicProperty = {
  id: 'recanto-das-aguas',
  name: 'Recanto das Águas',
  slug: 'recanto-das-aguas',
  location: 'São Roque de Minas',
  shortDescription: 'Chácara grande',
  description: 'Chácara com cachoeira.',
  capacity: 8,
  bedrooms: 4,
  bathrooms: 3,
  amenities: ['cachoeira', 'piscina'],
  pricingMode: 'package',
  packageRate: 5000,
  availableDates: [{ start: '2026-12-01', end: '2026-12-31' }],
  unavailableDates: [],
  whatsappNumber: '5537988887777',
  active: true,
}
