import type { ReactNode } from 'react'

interface Props {
  label: string
  count: number
  icon: ReactNode
  tone: 'teal' | 'amber' | 'green' | 'red' | 'violet'
  active?: boolean
  onClick?: () => void
}
export function Metric({ label, count, icon, tone, active, onClick }: Props) {
  const content = (
    <>
      <span className="metric-icon">{icon}</span>
      <span>{label}</span>
      <strong>{count}</strong>
    </>
  )
  const className = 'metric ' + tone
  return onClick ? (
    <button className={className} aria-pressed={active} onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  )
}
