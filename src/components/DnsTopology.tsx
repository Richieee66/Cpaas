import { PacketMotion } from "./PacketMotion"
import { Globe } from 'lucide-react'
import { mix, ramp, smooth } from '../engine/animation'
import { actors, events, host } from '../lessons/protocols/dns'
import { cameraEase, projector } from '../engine/camera'
import { lane } from '../engine/routes'

const router = {x:278,y:230}
const internet = {x:496,y:315}
const [client,resolver,...servers] = actors
const access = [client,router,internet,resolver]
const routes = [access,...servers.map(server=>[resolver,internet,server])]
const view = (i:number) => i<0 ? [390,260,1] : events[i].stage===0 || events[i].stage===4 ? [382,258,1.03] : [540,252,1.14]
const offsets = [[-16,65],[ -46,-3],[0,-62],[0,-62],[0,-62]]


export function DnsTopology({cursor,progress}:{cursor:number;progress:number}) {
  const event=events[cursor]
  const index=event ? Math.max(event.from,event.to)-1 : 0
  const path=event?.packetKind==='response' ? [...routes[index]].reverse() : routes[index]
  const legs=path.slice(1).map((end,i)=>lane(path[i],end,44,7))
  const opening=cursor===0
  const focus=opening ? cameraEase(ramp(progress,[0,.16]))*(1-cameraEase(ramp(progress,[.32,.49]))) : 0
  const [cx,cy,zoom]=view(cursor).map((v,i)=>mix(
    mix(view(cursor-1)[i],v,cameraEase(ramp(progress,[0,.24]))),
    [client.x,client.y-18,1.94][i],focus))
  const project=projector(cx,cy,zoom)
  const clock=(opening || cursor===1) && progress<.78 ? .78*ramp(progress,[opening ? .4 : .22,.78]) : progress
  const reveal=smooth(ramp(clock,[.04,.28]))
  const seen=cursor<0 ? 3 : Math.min(3,event.stage)
  const fresh=cursor>=0 && event.stage!==events[cursor-1]?.stage
  const domain=host
  const cache=project(resolver)
  const miss=cursor===1 && progress<.26
  const cached=cursor===events.length-1 && progress>=.89
  return <svg className="network-scene" viewBox="0 0 780 520" role="img" aria-label="DNS 递归解析与逐级查询">
    <defs>
      <pattern id="dns-grid" width="62.354" height="36" patternUnits="userSpaceOnUse"><path d="M0 0 62.354 36 M62.354 0 0 36" className="scene-grid"/></pattern>
      <marker id="dns-tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="var(--line)"/></marker>
    </defs>
    <rect width="780" height="520" fill="url(#dns-grid)"/>
    <g transform={`translate(390 260) scale(${zoom}) translate(${-cx} ${-cy})`}>
      {[access,...servers.slice(0,seen).map(s=>[internet,s])].map((route,i)=>route.slice(1).map((end,j)=>{
        const start=route[j], angle=Math.atan2(end.y-start.y,end.x-start.x)*180/Math.PI
        const length=Math.hypot(end.x-start.x,end.y-start.y)
        return <g opacity={fresh && i===event.stage ? reveal : 1} key={i+'-'+j} transform={`translate(${start.x} ${start.y}) rotate(${angle})`}>
          <path className="network-link" d={`M44 -7H${length-44}`} markerEnd="url(#dns-tip)"/>
          <path className="network-link" d={`M${length-44} 7H44`} markerEnd="url(#dns-tip)"/>
        </g>
      }))}
      {event && legs.map(({start,end},i)=><line key={i} opacity={reveal}
        x1={start.x} y1={start.y} x2={end.x} y2={end.y}
        className={'network-link lit layer-'+event.layer}/>)}
      <g opacity={1-focus*.92} className="network-device" transform={`translate(${router.x} ${router.y})`}>
        <image className="source-device" href="/reference/protocol-explorer/router.svg" x="-66" y="-68" width="132" height="120"/>
        <text y="55">路由器</text><text className="network-id" y="70">192.168.1.1</text>
      </g>
      <g transform={`translate(${internet.x} ${internet.y})`} className="network-device" color="var(--text)">
        <image className="source-device" href="/reference/protocol-explorer/internet.svg" x="-65" y="-46" width="130" height="92"/>
        <text y="56">互联网</text>
      </g>
      {actors.map((actor,i)=><g opacity={i<2 || i-1<seen ? 1 : i-1>seen ? .28 : fresh ? .28+.72*reveal : 1} key={actor.id} className="network-device" transform={`translate(${actor.x} ${actor.y})`}>
        <image className="source-device" href={'/reference/protocol-explorer/'+(i?'dns':'client')+'.svg'} x={i?-46:-71} y={i?-42:-68} width={i?92:142} height={i?84:136}/>
        <g transform={`translate(${offsets[i].join(' ')})`}>
          <text style={{textAnchor:i<2?'end':'middle'}}>{actor.name}</text>
          <text style={{textAnchor:i<2?'end':'middle'}} className="network-id" y="15">{actor.id}</text>
        </g>
      </g>)}
    </g>
    {opening && focus>0 && <g transform="translate(390 94)" opacity={focus}>
      <rect x="-131" y="-22" width="262" height="44" rx="6" fill="var(--surface)" stroke="var(--blue)" strokeWidth="2"/>
      <Globe x="-116" y="-10" size="20" color="var(--blue)"/>
      <text x="-83" y="6" fontSize="18" fill="var(--text)">{domain.slice(0,Math.ceil(domain.length*ramp(progress,[.14,.29])))}│</text>
    </g>}
    {(miss || cached) && <g transform={`translate(${cache.x+53} ${cache.y-34})`} className={miss?"layer-引荐":"layer-回答"}>
      <rect y="-14" width={miss?93:160} height="28" rx="4" stroke="currentColor" fill="var(--surface)"/>
      <text x="9" y="5" fontSize="13" fill="var(--text)">{miss?"不在缓存中":"已缓存 · TTL 3600 秒"}</text>
    </g>}
    {event && <PacketMotion event={event} progress={clock} path={legs.map(({start,end})=>({start:project(start),end:project(end)}))}/>}
  </svg>
}
