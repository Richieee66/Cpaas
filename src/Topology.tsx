import { PlatformCheck } from './components/PlatformCheck'
import { useId } from 'react'
import { mix, ramp, smooth, timeline, type Actor, type Scene, type SceneEvent } from './animation'

const devices = { application: 'client', platform: 'web', gateway: 'dns', database: 'dns', network: 'router', mobile: null, user: null }
const width = 780
const height = 520

function route(from: Actor, to: Actor) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy) || 1
  const inset = Math.min(62, length / 3)
  const start = { x: from.x + dx / length * inset, y: from.y + dy / length * inset }
  const end = { x: to.x - dx / length * inset, y: to.y - dy / length * inset }
  return { start, end, path: `M ${start.x} ${start.y} L ${end.x} ${end.y}` }
}

function camera(actors: readonly Actor[], event?: SceneEvent) {
  if (!event || event.delivery) return { x: width / 2, y: height / 2, zoom: 1 }
  if (event.layer === '平台处理') return { x: 300, y: 146, zoom: 1.15 }
  const [a, b] = [actors[event.from], actors[event.to]]
  const zoom = Math.min(1.5, width / (Math.abs(b.x - a.x) + 290), height / (Math.abs(b.y - a.y) + 220))
  return { x: mix(a.x, b.x, .5), y: mix(a.y, b.y, .5), zoom }
}

export function Topology({ scene, cursor, progress }: { scene: Scene, cursor: number, progress: number }) {
  const uid = useId()
  const { actors, events, regions } = scene
  const current = events[cursor]
  const prior = events[cursor - 1]
  const internal = current?.layer === '平台处理'
  const exiting = !internal && prior?.layer === '平台处理'
  const previous = camera(actors, events[cursor - 1])
  const next = camera(actors, current)
  const focus = smooth(ramp(progress, timeline.focus))
  const zoom = mix(previous.zoom, next.zoom, focus)
  const centerX = mix(previous.x, next.x, focus)
  const centerY = mix(previous.y, next.y, focus)
  const overview = !current
  const revealed = new Set(events.slice(0, cursor).flatMap(event => [event.from, event.to]))
  const links = new Map(events.map(event => [
    [event.from, event.to].sort((a, b) => a - b).join('-'), event,
  ]))
  const delivery = current?.delivery
  const parcel = delivery && route(actors[delivery.from], actors[delivery.to])
  const fraction = delivery ? mix(delivery.start, delivery.end,
    delivery.arrival ? ramp(progress, [0, timeline.arrival[0]]) : progress) : 0
  const activeRoute = current && !internal && !delivery?.arrival && route(actors[current.from], actors[current.to])
  const flight = ramp(progress, timeline.travel) * (current?.lost ? .5 : 1)
  const reveal = smooth(ramp(progress, timeline.reveal))
  const packetOpacity = ramp(progress, [.33, .42]) * (1 - ramp(progress, [.83, .97]))

  return <svg className="network-scene" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="协议交互演示">
    <defs>
      <pattern id={`${uid}-grid`} width="62.354" height="36" patternUnits="userSpaceOnUse"><path d="M0 0 62.354 36 M62.354 0 0 36" className="scene-grid"/></pattern>
      <radialGradient id={`${uid}-fade`}><stop offset="0" stopColor="var(--surface)" stopOpacity="0"/><stop offset="1" stopColor="var(--surface)" stopOpacity=".85"/></radialGradient>
      {[...new Set(events.map(event => event.layer))].map(layer => <marker key={layer} id={`${uid}-arrow-${layer}`} className={`layer-${layer}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker>)}
    </defs>
    <rect width={width} height={height} fill={`url(#${uid}-grid)`}/>
    <rect width={width} height={height} fill={`url(#${uid}-fade)`}/>
    <g transform={`translate(${width / 2} ${height / 2}) scale(${zoom}) translate(${-centerX} ${-centerY})`}>
      {regions?.map(region => {
        const participants = actors.map((actor, index) => ({actor, index})).filter(({ actor }) => actor.x >= region.x && actor.x <= region.x + region.width && actor.y >= region.y && actor.y <= region.y + region.height)
        const seen = participants.some(({ index }) => revealed.has(index))
        const entering = participants.some(({ index }) => index === current?.from || index === current?.to)
        return <g key={region.label} opacity={overview || seen ? 1 : entering ? reveal : 0}>
          <rect className="network-zone" {...{ x: region.x, y: region.y, width: region.width, height: region.height }} rx="17"/>
          <text className="zone-title" x={region.x + region.width / 2} y={region.y + 15}>{region.label}</text>
        </g>
      })}
      {[...links].map(([key, event]) => <path key={key} d={route(actors[event.from], actors[event.to]).path} className="network-link"/>)}
      {current && activeRoute && <path d={activeRoute.path} markerEnd={`url(#${uid}-arrow-${current.layer})`} className={`network-link lit layer-${current.layer} ${current.lost ? 'lost' : ''}`}/>}
      {actors.map((actor, index) => {
        const device = devices[actor.kind]
        const source = current?.from === index
        const target = current?.to === index
        const onPath = delivery?.from === index || delivery?.to === index
        const entered = onPath || overview || revealed.has(index)
        const visibility = entered ? 1 : source ? smooth(ramp(progress, [0, .19])) : target ? reveal : 0
        const lift = (1 - visibility) * 17
        const emphasis = onPath || source || target
        return <g key={actor.id} transform={`translate(${actor.x} ${actor.y + lift})`} opacity={current ? Math.max(.13, visibility * (emphasis ? 1 : .38)) : 1} className={`network-node ${emphasis ? 'focused' : ''}`}>
          <title>{[actor.name, actor.id, actor.description].join(' · ')}</title>
          <g className="network-device">
            {actor.kind === 'user' ? <g className="buyer-icon" fill="var(--text)" stroke="var(--text)" strokeWidth="3" strokeLinejoin="round">
              <circle cy="-27" r="21"/>
              <path d="M-40 35 Q-40 7 -16 3 Q0 12 16 3 Q40 7 40 35 Q40 41 34 41 H-34 Q-40 41 -40 35Z"/>
              <path d="M-16 4 L0 23 16 4" fill="var(--surface)" stroke="var(--surface)"/>
            </g> : device ? <image className="source-device" href={`/reference/protocol-explorer/${device}.svg`} x="-67" y="-67" width="134" height="120"/> : <g className="device-phone"><path d="M-33 48 14 21 51 42 4 69Z" opacity=".12"/><path d="M-24-44 16-65 30-57 30 33-10 56-24 48Z"/><path d="M-17-38 20-58 20 27-17 48Z"/><path d="M-12-26 14-40 14 21-12 36Z" fill="var(--surface)"/><path d="M-3-39 5-43 M-3 40 3 37"/><path d="M-7 0 8-8 8 5-7 14Z" fill="var(--soft-line)"/></g>}
            <text y="76">{actor.name}</text><text className="network-id" y="93">{actor.id}</text>
          </g>
        </g>
      })}
      {parcel && <g className="parallel-delivery" color="var(--green)">
        <path d={parcel.path} className="network-link lit"/>
        <path d={parcel.path} pathLength="1" stroke="currentColor" strokeWidth="3" strokeDasharray={`${fraction} 1`}/>
        <g transform={`translate(${mix(parcel.start.x, parcel.end.x, fraction)} ${mix(parcel.start.y, parcel.end.y, fraction)})`}>
          <rect x="-16" y="-11" width="32" height="22" rx="4" fill="var(--surface)" stroke="currentColor" strokeWidth="3"/>
          <path d="M-14 -9 L0 2 14 -9" fill="none" stroke="currentColor" strokeWidth="3"/>
        </g>
        <g transform="translate(558 153)">
          <rect x="-69" y="-18" width="138" height="32" rx="5" fill="var(--surface)" stroke="currentColor"/>
          <text textAnchor="middle" y="3" fontSize="15" fontWeight="700" fill="var(--text)">#9527 · {fraction >= 1 ? '已送达' : '投递中'}</text>
          <path d="M0 14V53" stroke="currentColor" strokeDasharray="3 3"/>
        </g>
      </g>}
      {current && activeRoute && packetOpacity > 0 && (() => {
        const {start, end} = activeRoute
        const x = mix(start.x, end.x, flight)
        const y = mix(start.y, end.y, flight)
        const annotation = current.annotation ?? { label: current.name }
        const textWidth = (text: string) => [...text].reduce((total, char) => total + (char.charCodeAt(0) > 255 ? 10 : 5.8), 0)
        const boxWidth = Math.max(64, textWidth(annotation.label) + 16, annotation.detail ? textWidth(annotation.detail) + 16 : 0)
        const boxHeight = annotation.detail ? 34 : 22
        const top = -16 - boxHeight
        return <g transform={`translate(${x} ${y})`} className={`flying-packet layer-${current.layer}`}>
          <title>{current.layer} · {current.name}</title>
          <circle className="packet-halo" r="9" opacity={packetOpacity}/><circle className="packet-dot" r="4" opacity={packetOpacity}/>
          <g className="packet-annotation" transform={`scale(${1.4 / zoom})`} aria-label={annotation.detail ? `${annotation.label} · ${annotation.detail}` : annotation.label}>
            <path className="annotation-stem" d="M0 -16V-6.5"/>
            <rect className="annotation-body" x={-boxWidth / 2} y={top} width={boxWidth} height={boxHeight} rx="1"/>
            <rect className="annotation-heading" x={-boxWidth / 2} y={top} width={boxWidth} height={annotation.detail ? 18 : 22} rx="1"/>
            <text className="annotation-label" y={top + (annotation.detail ? 12 : 14)}>{annotation.label}</text>
            {annotation.detail && <text className="annotation-detail" y={top + 29}>{annotation.detail}</text>}
          </g>
        </g>
      })()}
    </g>
    {(internal || exiting) && <PlatformCheck step={internal ? current.name : prior.name}
      progress={internal ? progress : 1} previous={prior?.layer === '平台处理' ? prior.name : undefined}
      focus={focus} exiting={exiting}
      x={390 + (actors[1].x-centerX)*zoom} y={260 + (actors[1].y-centerY-56)*zoom}/>}
  </svg>
}
