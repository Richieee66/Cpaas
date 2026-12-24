import { PlatformCheck } from './components/PlatformCheck'
import { useId } from 'react'
import { BriefcaseBusiness, Phone } from 'lucide-react'

function WhatsAppBadge({business=false}: {business?:boolean}) {
  const SymbolIcon = business ? BriefcaseBusiness : Phone
  return <g>
    <path d="M-15 16l3-9a16 16 0 1 1 6 6Z" fill="#078968" stroke="white" strokeWidth="2"/>
    <SymbolIcon x="-8" y="-9" size={17} color="white" fill={business?'none':'white'}/>
  </g>
}
import { mix, ramp, smooth, timeline, type Actor, type Scene, type SceneEvent } from './animation'

const devices = { application: 'client', platform: 'web', gateway: 'dns', database: 'dns', network: 'router', mobile: null, user: null, queue: null, review: null }

function MessageQueue({amount}: {amount:number}) {
  return <g stroke="var(--blue)" strokeWidth="1.8" strokeLinejoin="round" fill="var(--surface)">
    <path d="M-51 10L-6 -16 51 16 6 42Z" fill="var(--soft-line)"/>
    <path d="M-51 10L6 42 51 16V24L6 50 -51 18Z"/>
    {[0,1,2].map(i=>{
      const active = i===2
      const offset = active ? 0 : (1-amount)*12
      return <g key={i} opacity={active?amount:1} transform={`translate(${-40+i*17+offset} ${-14+i*10+offset*.58-(active?(1-amount)*28:0)}) skewY(-30)`}>
        <rect width="43" height="31" rx="3" fill={active?'var(--blue)':'var(--surface)'}/>
        <path d="M2 3L21.5 19 41 3" fill="none" stroke={active?'white':'var(--blue)'}/>
      </g>
    })}
  </g>
}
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
  const [a, b] = [actors[event.from], actors[event.to]]
  if (event.layer === '平台处理') return { x: a.x + 80, y: a.y - 4, zoom: 1.15 }
  const zoom = Math.min(1.5, width / (Math.abs(b.x - a.x) + 290), height / (Math.abs(b.y - a.y) + 220))
  return { x: mix(a.x, b.x, .5), y: mix(a.y, b.y, .5), zoom }
}

export function Topology({ scene, cursor, progress }: { scene: Scene, cursor: number, progress: number }) {
  const uid = useId()
  const { actors, events, regions } = scene
  const current = events[cursor]
  const prior = events[cursor - 1]
  const internal = current?.layer === '平台处理'
  const processor = actors[internal ? current.from : prior?.from ?? 0]
  const exiting = !internal && prior?.layer === '平台处理'
  const previous = camera(actors, events[cursor - 1])
  const next = camera(actors, current)
  const focus = smooth(ramp(progress, timeline.focus))
  const zoom = mix(previous.zoom, next.zoom, focus)
  const centerX = mix(previous.x, next.x, focus)
  const centerY = mix(previous.y, next.y, focus)
  const overview = !current
  const revealed = new Set(events.slice(0, cursor).flatMap(event => [event.from, event.to]))
  const review = current && [actors[current.from], actors[current.to]].find(actor => actor.kind === 'review')
  const receipt = events.slice(0, Math.max(0,cursor + (progress >= timeline.travel[1] ? 1 : 0))).reverse().find(event => event.receipt)
  const links = new Map(events.filter(event => !event.temporaryLink && actors[event.from].kind !== 'review' && actors[event.to].kind !== 'review').map(event => [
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
      {!review && [...links].map(([key, event]) => <path key={key} d={route(actors[event.from], actors[event.to]).path} className="network-link"/>)}
      {current && activeRoute && <path style={review ? { strokeDasharray: "6 5", color: "#e57814", stroke: "currentColor" } : undefined} d={activeRoute.path} markerEnd={`url(#${uid}-arrow-${current.layer})`} className={`network-link lit layer-${current.layer} ${current.lost ? 'lost' : ''}`}/>}
      {actors.map((actor, index) => {
        if (actor.kind === 'review') {
          return actor === review && <g key={actor.id} transform={`translate(${actor.x} ${actor.y})`} opacity={prior?.from === index || prior?.to === index ? 1 : focus}>
            <rect x="-59" y="-25" width="118" height="50" rx="6" fill="var(--surface)" stroke="#e57814"/>
            <text textAnchor="middle" fill="var(--text)" fontSize="14" fontWeight="700" y="-3">{actor.id}</text>
            <text textAnchor="middle" fill="var(--text)" fontSize="12" y="15">{actor.name}</text>
          </g>
        }
        if (review && actor.x === review.x && actor.y === review.y) return null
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
            {actor.kind === 'queue' ? (
              <MessageQueue amount={overview || current?.name==='拉取请求' ? 1 :
                current?.name==='优先级入队' ? smooth(ramp(progress,[.62,.86])) :
                current?.name==='取出通知' ? 1-smooth(ramp(progress,[.31,.48])) : 0}/>
            ) : actor.kind === 'user' ? (
              <g className="buyer-icon" stroke="var(--text)" strokeWidth="2" strokeLinejoin="round">
                <path d="M-28 25Q-28 11-11 7L0 16 11 7Q28 11 28 25V28Q0 39-28 28Z" fill="var(--soft-line)"/>
                <path d="M-11 7L0 25 11 7 0 12Z" fill="var(--surface)"/>
                <circle cy="-13" r="14" fill="var(--surface)"/>
                <path d="M-14-13Q-16-30 0-29Q15-29 14-12Q7-13 3-20Q-5-13-14-13Z" fill="var(--accent)"/>
              </g>
            ) : device ? (
              <image className="source-device" href={`/reference/protocol-explorer/${device}.svg`} x="-67" y="-67" width="134" height="120"/>
            ) : (
              <g className="device-phone" transform="scale(.88)" strokeLinejoin="round" strokeLinecap="round">
                <path d="M-40 29L4 5 42 26-2 51Z" fill="var(--soft-line)" stroke="none"/>
                <g transform="translate(-4 0) skewY(-29)">
                  <rect x="-14" y="-35" width="42" height="77" rx="7" fill="var(--line)"/>
                  <rect x="-20" y="-38" width="42" height="77" rx="7" fill="var(--surface)"/>
                  <rect x="-16.5" y="-34" width="35" height="69" rx="4" strokeWidth="1"/>
                  <path d="M-5-30H5M-6 31H7M25-14V-2"/>
                  <path d="M-12-14H13V2H-4L-10 8V2H-12Z" fill="var(--blue)"/>
                  <path d="M-7-9H8M-7-4H3" stroke="white" strokeWidth="2"/>
                </g>
              </g>
            )}
            {actor.badge && <g transform={actor.kind==='mobile'?'translate(21 -29) scale(.8)':'translate(36 -33)'}>
              <WhatsAppBadge business={actor.badge==='business'}/>
            </g>}
            {receipt?.receipt && receipt.to === index && <g transform="translate(0 -84)">
              <rect x="-55" y="-15" width="110" height="30" rx="15" fill="var(--surface)" stroke="var(--line)"/>
              <text x="-15" y="4">#9527</text>
              <g transform="translate(14 0)" stroke={receipt.receipt==='read'?'#1688ff':'#758398'} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M0 0l5 5 10-11"/>
                {receipt.receipt!=='sent' && <path d="M9 2l3 3 10-11"/>}
              </g>
            </g>}
            <text y="76">{actor.name}</text><text className="network-id" y="93">{actor.id}</text>
          </g>
        </g>
      })}
      {current?.chat && <g transform={`translate(${actors[current.chat.read ? current.from : current.to].x-284} ${actors[current.chat.read ? current.from : current.to].y-74})`}
        opacity={smooth(ramp(progress,current.chat.read?[.08,.23]:[.63,.8]))}>
        <rect width="228" height="68" rx="11" fill="#e1f9eb" stroke="#078968"/>
        <g transform="translate(20 20) scale(.65)"><WhatsAppBadge/></g>
        <text x="37" y="25" fill="#075c49" fontWeight="700" fontSize="14">{current.chat.sender}</text>
        <text x="12" y="51" fill="#103c35" fontSize="13">{current.chat.body}</text>
      </g>}
      {current?.notification &&
        <g transform={`translate(${actors[current.from].x-111} ${actors[current.from].y+103})`} opacity={smooth(ramp(progress,[0,.2]))*(1-ramp(progress,[.86,1]))}>
          <rect width="222" height="61" rx="10" fill="var(--surface)" stroke="var(--blue)"/>
          <text x="13" y="23" fontSize="15" fontWeight="700" fill="var(--blue)">{current.notification.sender}</text>
          <text x="13" y="45" fontSize="13" fill="var(--text)">{current.notification.body}</text>
        </g>}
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
        const stem = actors[current.from].kind==='queue' || actors[current.to].kind==='queue' ? 65 : 16
        const top = -stem - boxHeight
        return <g transform={`translate(${x} ${y})`} className={`flying-packet layer-${current.layer}`}>
          <title>{current.layer} · {current.name}</title>
          <circle className="packet-halo" r="9" opacity={packetOpacity}/><circle className="packet-dot" r="4" opacity={packetOpacity}/>
          {(actors[current.from].kind==='queue' || (actors[current.to].kind==='queue' && current.name==='优先级入队')) &&
            <g opacity={packetOpacity}>
              <rect x="-12" y="-9" width="24" height="18" rx="3" fill="var(--blue)"/>
              <path d="M-10 -6L0 2 10 -6" fill="none" stroke="white" strokeWidth="2"/>
            </g>}
          <g className="packet-annotation" transform={`scale(${1.4 / zoom})`} aria-label={annotation.detail ? `${annotation.label} · ${annotation.detail}` : annotation.label}>
            <path className="annotation-stem" d={`M0 -${stem}V-6.5`}/>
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
      x={390 + (processor.x-centerX)*zoom} y={260 + (processor.y-centerY-56)*zoom}/>}
  </svg>
}
