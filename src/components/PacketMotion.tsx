import { mix, packetCaption, ramp, timeline } from '../engine/animation'
import type { SceneEvent } from '../engine/types'

import { trace, type Segment } from '../engine/routes'

const measure=(text:string,size:number)=>Array.from(text).reduce((sum,c)=>sum+size*(c.charCodeAt(0)>255?1:.63),0)

interface Props {
  event:SceneEvent
  progress:number
  path:Segment[]
}

export function PacketMotion({event,progress,path}:Props) {
  const enter=ramp(progress,[.19,timeline.travel[0]])
  const exit=ramp(progress,[timeline.travel[1],.89])
  if(!enter || exit===1) return null
  const scale=(1+2.2*(enter-1)**3+1.2*(enter-1)**2)*(1-exit**3)
  const {edge,distance}=trace(path,ramp(progress,timeline.travel)*(event.lost ? .5 : 1))
  const at=(offset:number)=>{
    const t=edge.length ? Math.max(0,distance-offset)/edge.length : 0
    return {x:mix(edge.start.x,edge.end.x,t),y:mix(edge.start.y,edge.end.y,t)}
  }
  const point=at(0)
  const {label,lines}=packetCaption(event)
  const width=Math.ceil(Math.max(measure(label,12),...lines.map(line=>measure(line,10))))+16
  const body=lines.length ? 9+15*lines.length : 0
  const darkHeader=['配置','引荐','投递','SMTP命令','IMAP命令'].includes(event.layer)
  return <g className={'moving-packet layer-'+event.layer} pointerEvents="none" opacity={1-exit**3}>
    {[10,20,30].map((gap,i)=>{
      const tail=at(gap)
      return distance>gap && <circle key={gap} cx={tail.x} cy={tail.y} r={3.6-i}
        opacity={(.45-.12*i)*(1-exit)} fill="currentColor"/>
    })}
    <g transform={`translate(${point.x} ${point.y}) scale(${scale*.87})`}>
      <circle r="13" fill="currentColor" opacity=".18"/>
      <circle r="6" stroke="var(--surface)" strokeWidth="2" fill="currentColor"/>
      <g transform="translate(0 -16) scale(1.26)" aria-label={[label,...lines].join(' · ')}>
        {body>0 && <rect x={-width/2} y={-body-4} width={width} height={body+4} rx="3"
          fill="var(--surface)" stroke="currentColor"/>}
        <rect x={-width/2} y={-body-22} width={width} height="22" rx="3" fill="currentColor"/>
        <text textAnchor="middle" dominantBaseline="central" y={-body-11} fontWeight="700"
          fontSize="12" fill={darkHeader?'#10245c':'white'}>{label}</text>
        {lines.map((line,i)=><text key={i} x={8-width/2} y={-body+15+i*15}
          fontSize="10" fill="var(--text)">{line}</text>)}
      </g>
    </g>
  </g>
}