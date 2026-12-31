'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function DashNav({ items }) {
  const path = usePathname()
  return (
    <nav className="dash-nav" aria-label="Espace rédaction">
      {items.map((i, n) => {
        const on = i.href === '/dashboard' ? path === '/dashboard' : path.startsWith(i.href)
        const head = i.g && i.g !== 'Principal' && i.g !== items[n - 1]?.g
        return <span key={i.href} style={{ display: 'contents' }}>{head && <span className="nav-g">{i.g}</span>}<Link href={i.href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{i.label}</Link></span>
      })}
    </nav>)
}
