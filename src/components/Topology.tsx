import { sceneMotion, type Transition } from '../engine/sceneTimeline'
import { Inbox, MailServer } from './MailDevices'
import { PlatformCheck } from './PlatformCheck'
import { networkFrame, width, height } from '../engine/camera'
import { route, routePath } from '../engine/routes'
import { DnsLayout } from './DnsTopology'
import { PacketMotion } from './PacketMotion'
import { useId, useMemo, useState, useLayoutEffect, useRef } from 'react'
import { BriefcaseBusiness, Phone } from 'lucide-react'

function WhatsAppBadge({business=false}: {business?:boolean}) {
  const SymbolIcon = business ? BriefcaseBusiness : Phone
  return <g>
    <path d="M-15 16l3-9a16 16 0 1 1 6 6Z" fill="#078968" stroke="white" strokeWidth="2"/>
    <SymbolIcon x="-8" y="-9" size={17} color="white" fill={business?'none':'white'}/>
  </g>
}
import { mix, ramp, smooth, timeline } from '../engine/animation'
import type { Scene, SceneEvent } from '../engine/types'

const devices = { application: 'client', platform: 'web', gateway: 'dns', database: 'dns', network: 'router', mobile: null, user: null, queue: null, review: null, inbox: null }

function MessageQueue({amount}: {amount:number}) {
  return <g stroke="var(--device-ink)" strokeWidth="1.5" strokeLinejoin="round" fill="var(--surface)">
    <path d="M-44 21L11 -11 72 22 16 55Z" fill="var(--shadow)" stroke="none"/>
    <path d="M-51 10L-6 -16 51 16 6 42Z" fill="var(--soft-line)"/>
    <path d="M-51 10L6 42 51 16V24L6 50 -51 18Z"/>
    <path d="M6 42V50M-45 18l36 20" strokeWidth="1"/>
    {[0,1,2].map(i=>{
      const active = i===2
      const offset = active ? 0 : (1-amount)*12
      return <g key={i} opacity={active?amount:1} transform={`translate(${-40+i*17+offset} ${-14+i*10+offset*.58-(active?(1-amount)*28:0)}) skewY(-30)`}>
        <rect width="43" height="31" rx="3" fill={active?'var(--device-ink)':'var(--surface)'}/>
        <path d="M2 3L21.5 19 41 3" fill="none" stroke={active?'white':'var(--device-ink)'}/>
      </g>
    })}
  </g>
}

function prepareScene({actors,events,regions}:Scene) {
  const regionMembers=regions?.map(r=>actors.flatMap((a,i)=>
    a.x>=r.x && a.x<=r.x+r.width && a.y>=r.y && a.y<=r.y+r.height && a.kind!=="review" ? [i] : []))
  const layers = [...new Set(events.map(event=>event.layer))]
  const received = events.findIndex(event=>event.inbox)
  const permanent = new Map<string,number>()
  events.forEach(({from,to,temporaryLink},i)=>{
    if(from!==to && !temporaryLink && actors[from].kind!=='review' && actors[to].kind!=='review')
      permanent.set(from+'-'+to,i)
  })
  let receipt:SceneEvent | undefined
  const steps = events.map(event=>{
    const {from,to,delivery}=event
    if(event.receipt) receipt=event
    return {
      receipt,
      review:[actors[from],actors[to]].find(actor=>actor.kind==='review'),
      line:route(actors[from],actors[to],permanent.has(to+'-'+from) ? 6 : 0,event.via),
      parcel:delivery && route(actors[delivery.from],actors[delivery.to]),
    }
  })
  const links = Array.from(permanent,([key,i])=>({
    key, from:events[i].from, to:events[i].to, line:steps[i].line,
  }))
  return {regionMembers,links,layers,received,steps}
}

type TopologyProps = { transition?:Transition, scene: Scene, cursor: number, progress: number }

export function Topology(props: TopologyProps) {
  if (props.scene.layout === 'dns') {
    return <DnsLayout scene={props.scene} cursor={props.cursor} progress={props.progress}/>
  }
  return <SceneLayout {...props}/>
}

function SceneLayout({ scene, cursor, progress, transition }: TopologyProps) {
  const uid = useId()
  const { actors, events, regions } = scene
  const current = events[cursor]
  const prior = events[cursor - 1]
  const internal = current?.layer === '平台处理'
  const processor = actors[internal ? current.from : prior?.from ?? 0]
  const exiting = !internal && prior?.layer === '平台处理'
  const canvas=useRef<SVGSVGElement>(null)
  const motion=sceneMotion(transition)
  const {regionMembers, links, layers, received, steps} = useMemo(()=>prepareScene(scene),[scene])
  const [frames,setFrames]=useState<number[][]>([])
  useLayoutEffect(()=>{
    const svg=canvas.current!
    const fit=()=>{
      const viewport=svg.getBoundingClientRect()
      const boxes=actors.map((actor,i)=>{
        const b=svg.querySelector<SVGGElement>('[data-device="'+i+'"]')?.getBBox()
        const extra=events.some(e=>e.afterNotes?.actor===i) ? 130 : events.some(e=>e.note?.actor===i) ? 72 : 0
        return new DOMRect(actor.x+(b?.x??-59),actor.y+(b?.y??-25),(b?.width||118)+extra,b?.height||50)
      })
      function frame(indices?:number[]){
        const rects=indices ? indices.map(i=>boxes[i]) : boxes.slice()
        if(events.some(e=>e.layer==='平台处理' && (!indices || indices.includes(e.from))))
          rects.push(new DOMRect(95,64,590,131))
        regions?.forEach((r,i)=>{
          if(!indices || regionMembers?.[i].some(id=>indices.includes(id)))
            rects.push(new DOMRect(r.x,r.y,r.width,r.height))
        })
        const left=Math.min(...rects.map(b=>b.left)), top=Math.min(...rects.map(b=>b.top))
        const right=Math.max(...rects.map(b=>b.right)), bottom=Math.max(...rects.map(b=>b.bottom))
        return networkFrame(new DOMRect(left,top,right-left,bottom-top),viewport).split(' ').map(Number)
      }
      setFrames([frame(motion.from),frame(motion.to)])
    }
    fit()
    const observer=new ResizeObserver(fit)
    observer.observe(svg)
    let disposed=false
    document.fonts.ready.then(()=>{if(!disposed) fit()})
    return ()=>{disposed=true;observer.disconnect()}
  },[scene,motion.from,motion.to])
  const view=frames[0]?.map((n,i)=>mix(n,frames[1][i],motion.zoom)).join(" ")
  const focus=smooth(ramp(progress,timeline.focus))

  const arrival=received<0 || cursor<received?0:cursor>received?1:smooth(ramp(progress,[timeline.arrival[0],.97]))
  // Enhanced renderer et/An, evaluated on the course clock so seek and pause are deterministic.
  const elapsedAfterArrival=Math.max(0,progress-timeline.travel[1])*(current?.durationMs??1900)
  const motionEnd=progress===1
  const pulse=motionEnd?1:Math.min(1,elapsedAfterArrival/700)
  const lift=motionEnd?0:5*Math.sin(Math.PI*Math.min(1,elapsedAfterArrival/340))
  const review = steps[cursor]?.review
  const receipt = steps[progress >= timeline.travel[1] ? cursor : cursor-1]?.receipt
  // Anchor the short DNS-style note to playback so seeking never leaves stale labels.
  const notes=new Map<number,{text:string;opacity:number}>()
  for(const i of [cursor-1,cursor]){
    const note=events[i]?.note
    if(!note || motion.moving) continue
    const age=cursor-i+progress-(note.atStart?0:timeline.arrival[0])
    const opacity=smooth(ramp(age,[0,.11]))*(1-smooth(ramp(age,[.56,.78])))
    if(opacity>0) notes.set(note.actor,{text:note.text,opacity})
  }
  const after=current?.afterNotes
  if(after && transition && transition.noteMs>=0){
    const tick=transition.noteMs/after.intervalMs
    const text=after.labels[Math.floor(tick)]
    const phase=tick%1
    const opacity=smooth(ramp(phase,[0,.14]))*(1-smooth(ramp(phase,[.78,.98])))
    if(text && opacity>0) notes.set(after.actor,{text,opacity})
  }
  const delivery = current?.delivery
  const parcel = steps[cursor]?.parcel
  const fraction = delivery ? mix(delivery.start, delivery.end,
    delivery.arrival ? ramp(progress, [0, timeline.arrival[0]]) : progress) : 0
  const activeRoute = current && current.from!==current.to && !motion.moving && !internal && !delivery?.arrival && steps[cursor].line


  return <svg ref={canvas} className="network-scene" viewBox={view || "0 0 780 520"} role="img" aria-label="协议交互演示">
    <defs>
      <marker id={uid+"-idle"} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="var(--line)"/></marker>
      <pattern id={`${uid}-grid`} width="62.354" height="36" patternUnits="userSpaceOnUse"><path d="M0 0 62.354 36 M62.354 0 0 36" className="scene-grid"/></pattern>
      <radialGradient id={`${uid}-fade`}><stop offset="0" stopColor="var(--surface)" stopOpacity="0"/><stop offset="1" stopColor="var(--surface)" stopOpacity=".85"/></radialGradient>
      {layers.map(layer => <marker key={layer} id={`${uid}-arrow-${layer}`} className={`layer-${layer}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker>)}
    </defs>
    <rect width={width} height={height} fill={`url(#${uid}-grid)`}/>
    <rect width={width} height={height} fill={`url(#${uid}-fade)`}/>
    <g>
      <g>
      {regions?.map((region,i)=><g key={region.label} opacity={Math.max(0,...(regionMembers?.[i]??[]).map(id=>motion.node(id).opacity))}>
        <rect className="network-zone" x={region.x} y={region.y} width={region.width} height={region.height} rx="17"/>
        <text className="zone-title" x={region.x + region.width / 2} y={region.y + 15}>{region.label}</text>
      </g>)}
      {links.map(({key,from,to,line})=>{
        const t=motion.lane(from,to)
        if(t<=0) return null
        return <path key={key} d={t===1 ? line.path : routePath(line.legs,t)}
          markerEnd={"url(#"+uid+"-idle)"} className="network-link"/>
      })}
      {current && activeRoute && <path opacity={1-ramp(progress,[.86,.89])} style={{color: review ? "#e57814" : undefined}} d={activeRoute.path} markerEnd={`url(#${uid}-arrow-${current.layer})`} className={`network-link lit layer-${current.layer} ${current.lost ? 'lost' : ''}`}/>}
      {activeRoute && !current.lost && pulse>0 && pulse<1 && <circle className={`layer-${current.layer}`} cx={actors[current.to].x} cy={actors[current.to].y} r={14+pulse*46} fill="none" stroke="currentColor" strokeWidth="2" opacity={.6*(1-pulse)}/>}
      {actors.map((actor, index) => {
        if (actor.kind === 'review') {
          return actor === review && <g key={actor.id} transform={`translate(${actor.x} ${actor.y})`} opacity={prior?.from === index || prior?.to === index ? 1 : focus}>
            <rect x="-59" y="-25" width="118" height="50" rx="6" fill="var(--surface)" stroke="#e57814"/>
            <text textAnchor="middle" fill="var(--text)" fontSize="14" fontWeight="700" y="-3">{actor.id}</text>
            <text textAnchor="middle" fill="var(--text)" fontSize="12" y="15">{actor.name}</text>
          </g>
        }
        if (review && actor.x === review.x && actor.y === review.y) return null
        const {opacity,y,ring}=motion.node(index)
        const device = devices[actor.kind]
        return <g key={actor.id} transform={`translate(${actor.x} ${actor.y+y-(activeRoute && !current.lost && current.to===index ? lift : 0)})`} className="network-node" opacity={opacity}>
          {ring>0 && ring<1 && <circle r={14+ring*46} fill="none" stroke="var(--device-ink)" strokeWidth="2" opacity={.6*(1-ring)}/>}
          <title>{[actor.name, actor.id, actor.description].join(' · ')}</title>
          <g className="network-device" data-device={index}>
            {actor.kind === 'inbox' ? <Inbox arrival={arrival}/> : actor.mailRole ? <MailServer outgoing={actor.mailRole==='outgoing'}/> : actor.kind === 'queue' ? (
              <MessageQueue amount={!current || current?.name==='拉取请求' ? 1 :
                current?.name==='优先级入队' ? smooth(ramp(progress,[.62,.86])) :
                current?.name==='取出通知' ? 1-smooth(ramp(progress,[.31,.48])) : 0}/>
            ) : actor.kind === 'user' ? (
              <g className="buyer-icon" stroke="var(--device-ink)" strokeWidth="1.45" strokeLinejoin="round">
                <path d="M-29 25L0 9 39 30 10 46Z" stroke="none" fill="var(--shadow)"/>
                <path d="M-28 25L1 9 29 25 0 41Z" fill="var(--surface)"/>
                <path d="M-28 25V29L0 45 29 29V25L0 41Z" fill="var(--soft-line)"/>
                <path d="M-28 25Q-28 11-11 7L0 16 11 7Q28 11 28 25V28Q0 39-28 28Z" fill="var(--soft-line)"/>
                <path d="M-11 7L0 25 11 7 0 12Z" fill="var(--surface)"/>
                <circle cy="-13" r="14" fill="var(--surface)"/>
                <path d="M-14-13Q-16-30 0-29Q15-29 14-12Q7-13 3-20Q-5-13-14-13Z" fill="var(--line)"/>
              </g>
            ) : device ? (
              <image className="source-device" href={`/reference/protocol-explorer/${device}.svg`} x={device==='dns'?-47:-60} y={device==='dns'?-49:-61} width={device==='dns'?94:120} height={device==='dns'?96:116}/>
            ) : (
              <g className="device-phone" transform="scale(.88)" strokeLinejoin="round" strokeLinecap="round">
                <path d="M-34 32L9 7 57 31 12 57Z" fill="var(--shadow)" stroke="none"/>
                <g transform="translate(-4 0) skewY(-29)">
                  <rect x="-14" y="-35" width="42" height="77" rx="7" fill="var(--line)"/>
                  <rect x="-20" y="-38" width="42" height="77" rx="7" fill="var(--surface)"/>
                  <rect x="-16.5" y="-34" width="35" height="69" rx="4" strokeWidth="1"/>
                  <path d="M-5-30H5M-6 31H7M25-14V-2M25 3V10"/>
                  <path d="M-12-14H13V2H-4L-10 8V2H-12Z" fill="var(--device-ink)"/>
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
            <text x={actor.labelOffsetX} y={actor.labelAbove?-74:68}>{actor.name}</text><text className="network-id" x={actor.labelOffsetX} y={actor.labelAbove?-56:86}>{actor.id}</text>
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

      </g>
      {current?.inbox && <g transform={`translate(${actors[current.to].x-305} ${actors[current.to].y-28})`} opacity={arrival}>
        <rect width="240" height="60" rx="6" stroke="var(--blue)" fill="var(--surface)"/>
        <text x="12" y="23" fontSize="14" fontWeight="700" fill="var(--blue)">{current.inbox.sender}</text>
        <text x="12" y="44" fontSize="13" fill="var(--text)">{current.inbox.subject}</text>
      </g>}
      {current?.notification &&
        <g transform={`translate(${actors[current.from].x-111} ${actors[current.from].y+103})`} opacity={smooth(ramp(progress,[0,.2]))*(1-ramp(progress,[.86,1]))}>
          <rect width="222" height="61" rx="10" fill="var(--surface)" stroke="var(--blue)"/>
          <text x="13" y="23" fontSize="15" fontWeight="700" fill="var(--blue)">{current.notification.sender}</text>
          <text x="13" y="45" fontSize="13" fill="var(--text)">{current.notification.body}</text>
        </g>}
      {parcel && !motion.moving && <g className="parallel-delivery" color="var(--green)">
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
    </g>
    {[...notes].map(([index,note])=>{
      const actor=actors[index]
      const w=18+Array.from(note.text).reduce((sum,c)=>sum+(c.charCodeAt(0)>255?13:8),0)
      return <g key={index} className="entity-note" opacity={note.opacity}
        transform={`translate(${actor.x+(actor.kind==='mobile'?35:53)} ${actor.y-12})`}>
        <rect y="-14" width={w} height="28" rx="4" stroke="var(--protocol-路由)" fill="var(--surface)"/>
        <text x="9" y="5" fontSize="13" fill="var(--text)">{note.text}</text>
      </g>
    })}
    {current && activeRoute && <PacketMotion event={current} progress={progress}
      path={activeRoute.legs}/>}

    {!motion.moving && (internal || exiting) && <PlatformCheck step={internal ? current.name : prior.name}
      progress={internal ? progress : 1} previous={prior?.layer === '平台处理' ? prior.name : undefined}
      focus={focus} exiting={exiting}
      x={processor.x} y={processor.y-56}/>}
  </svg>
}
