import type { ReactNode } from 'react'

type SectionCardProps = {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}

export function SectionCard({ title, description, action, children }: SectionCardProps) {
  return (
    <section className="section-card stack">
      <div className="split">
        <div>
          <h3>{title}</h3>
          {description ? <p className="subtle">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}