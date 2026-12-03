import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/catalog', label: 'Catálogo' },
  { to: '/intents', label: 'Intenções' },
  { to: '/branding', label: 'Aparência' },
  { to: '/handoff', label: 'Atendimento' },
  { to: '/analytics', label: 'Analytics' },
]

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="cb-layout">
      <aside className="cb-sidebar">
        <div className="cb-brand">
          Chatbook
          <small>painel de configuração</small>
        </div>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `cb-nav-link${isActive ? ' active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
        <div className="cb-sidebar-footer">
          @chatbook/config 0.1.0
          <br />
          motor determinístico, zero backend
        </div>
      </aside>
      <main className="cb-main">{children}</main>
    </div>
  )
}
