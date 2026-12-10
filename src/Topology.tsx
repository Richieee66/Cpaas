import { Cable, Check, Mail, Send, Smartphone } from 'lucide-react'
import { useId } from 'react'
import { easeOut, mix, ramp, smooth, timeline, type Actor, type Scene, type SceneEvent } from './animation'

const devices = { application: 'laptop', platform: 'server', gateway: 'server', database: 'database', network: 'router' } as const
const packets = { request: Send, response: Check, message: Mail, connection: Cable }
const width = 780
const height = 360

function route(from: Actor, to: Actor) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy) || 1
  const inset = Math.min(35, length / 3)
  const start = { x: from.x + dx / length * inset, y: from.y + dy / length * inset }
  const end = { x: to.x - dx / length * inset, y: to.y - dy / length * inset }
  const control = { x: mix(start.x, end.x, .5), y: mix(start.y, end.y, .5) }
  return { start, end, control, path: `M ${start.x} ${start.y} L ${end.x} ${end.y}` }
}

function camera(actors: readonly Actor[], event?: SceneEvent) {
  if (!event) return { x: width / 2, y: height / 2, zoom: 1 }
  const [a, b] = [actors[event.from], actors[event.to]]
  const zoom = Math.min(1.62, width / (Math.abs(b.x - a.x) + 250), height / (Math.abs(b.y - a.y) + 150))
  return { x: mix(a.x, b.x, .5), y: mix(a.y, b.y, .5), zoom }
}

export function Topology({ scene, cursor, progress }: { scene: Scene, cursor: number, progress: number }) {
  const uid = useId()
  const { actors, events, regions } = scene
  const current = events[cursor]
  const previous = camera(actors, events[cursor - 1])
  const next = camera(actors, current)
  const focus = easeOut(ramp(progress, timeline.focus))
  const zoom = mix(previous.zoom, next.zoom, focus)
  const centerX = mix(previous.x, next.x, focus)
  const centerY = mix(previous.y, next.y, focus)
  const overview = !current
  const revealed = new Set(events.slice(0, cursor).flatMap(event => [event.from, event.to]))
  const links = new Map(events.slice(0, overview ? events.length : cursor + 1).map(event => [
    [event.from, event.to].sort((a, b) => a - b).join('-'), event,
  ]))
  const activeRoute = current && route(actors[current.from], actors[current.to])
  const flight = ramp(progress, timeline.travel)
  const arrival = ramp(progress, timeline.arrival)
  const reveal = easeOut(ramp(progress, timeline.reveal))
  const packetOpacity = ramp(progress, [.33, .42]) * (1 - ramp(progress, [.83, .97]))
  const PacketIcon = current && packets[current.packetKind]

  return <svg className="network-scene" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="短信投递演示">
    <defs>
      <pattern id={`${uid}-grid`} width="42" height="24" patternUnits="userSpaceOnUse"><path d="M0 12 21 0 42 12 21 24Z" className="scene-grid"/></pattern>
      <marker id={`${uid}-arrow`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L7 4 L0 8Z" fill="context-stroke"/></marker>
    </defs>
    <rect width={width} height={height} fill={`url(#${uid}-grid)`}/>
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
      {[...links].map(([key, event]) => <path key={key} d={route(actors[event.from], actors[event.to]).path} className="network-link" opacity={overview || (revealed.has(event.from) && revealed.has(event.to)) ? 1 : reveal}/>)}
      {current && activeRoute && <path d={activeRoute.path} markerEnd={`url(#${uid}-arrow)`} className={`network-link lit packet-${current.packetKind}`} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - easeOut(ramp(progress, timeline.link))} style={{ strokeDasharray: 1 }} opacity={reveal}/>}
      {actors.map((actor, index) => {
        const device = actor.kind === 'mobile' ? null : devices[actor.kind]
        const source = current?.from === index
        const target = current?.to === index
        const entered = overview || revealed.has(index)
        const visibility = entered ? 1 : source ? smooth(ramp(progress, [0, .19])) : target ? reveal : 0
        if (!visibility) return null
        const lift = (1 - visibility) * 17
        const emphasis = source || target
        return <g key={actor.id} transform={`translate(${actor.x} ${actor.y + lift})`} opacity={visibility * (current && !emphasis ? .53 : 1)} className={`network-node ${emphasis ? 'focused' : ''}`}>
          <title>{[actor.name, actor.id, actor.description].join(' · ')}</title>
          {target && arrival > 0 && arrival < 1 && <ellipse className={`arrival-ring packet-${current.packetKind}`} cy="10" rx={34 + 20 * arrival} ry={16 + 12 * arrival} opacity={1 - arrival}/>}
          <g className="network-device">
            {device ? <image href={`/devices/${device}.svg`} x="-52" y="-60" width="104" height="92"/> : <g className="phone-device">
              <path className="device-shadow" d="M-25 18 5 2 36 19 5 36Z"/>
              <path fill="#cddcf8" stroke="#1b3fae" strokeWidth="1.5" d="M-15-41 7-52 27-39V12L5 25-15 13Z"/>
              <path fill="#f4f8ff" stroke="#1b3fae" strokeWidth="1.5" d="M-15-41 5-29V25L-15 13Z"/>
              <Smartphone x="-12" y="-27" width="15" height="34" strokeWidth="1.4"/>
            </g>}
            <text y="47">{actor.name}</text><text className="network-id" y="61">{actor.id}</text>
          </g>
        </g>
      })}
      {current && activeRoute && PacketIcon && packetOpacity > 0 && (() => {
        const {start, end, control} = activeRoute
        const u = 1 - flight
        const x = u * u * start.x + 2 * u * flight * control.x + flight * flight * end.x
        const y = u * u * start.y + 2 * u * flight * control.y + flight * flight * end.y
        const label = current.payload ?? current.name
        const labelWidth = Math.max(86, label.length * (current.payload ? 11 : 7) + 36)
        return <g transform={`translate(${x} ${y})`} opacity={packetOpacity} className={`flying-packet packet-${current.packetKind}`}>
          <circle r="4"/><path d="M0 -5V-18"/><rect x={-labelWidth / 2} y="-42" width={labelWidth} height="24" rx="6"/>
          <PacketIcon x={-labelWidth / 2 + 7} y="-35" width="12" height="12"/><text x={-labelWidth / 2 + 24} y="-26">{label}</text>
        </g>
      })()}
    </g>
  </svg>
}
