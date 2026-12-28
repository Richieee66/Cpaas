import { useEffect, useRef, type CSSProperties } from 'react'
import type { Actor } from '../engine/types'
import type { Interaction } from '../engine/types'

interface Props {
  actors: readonly Actor[]
  events: readonly Interaction[]
  cursor: number
  onInspect: (index: number) => void
}

export function SequenceDiagram({ actors, events, cursor, onInspect }: Props) {
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    container.current?.querySelector('.active-event')?.scrollIntoView({ block: 'nearest', container: 'nearest' } as ScrollIntoViewOptions)
  }, [cursor])

  return <div className="sequence" ref={container} style={{ '--actor-count': actors.length } as CSSProperties}>
    <div className="lifelines">{actors.map(actor => <span key={actor.id}><code>{actor.id}</code><small>{actor.name}</small></span>)}</div>
    {events.map((event, index) => {
      const left = Math.min(event.from, event.to)
      const right = Math.max(event.from, event.to)
      return <div key={index} className={`sequence-row ${cursor === index ? 'active-event' : ''}`}>
        <button disabled={cursor < index} onClick={() => onInspect(index)}
          style={{ left: `${(left + (left === right ? 0 : 0.5)) * 100 / actors.length}%`, width: `${Math.max(1, right - left) * 100 / actors.length}%` }}
          className={`message ${left === right ? "internal" : ""} ${event.lost ? 'lost' : ''} layer-${event.layer} ${event.from > event.to ? 'back' : ''}`}><code>{event.title}</code></button>
      </div>
    })}
  </div>
}
