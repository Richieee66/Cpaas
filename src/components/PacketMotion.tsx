import { mix, ramp, timeline, type SceneEvent } from '../animation'

type Point = {x:number; y:number}

export function cameraEase(t:number) {
  return t < .5 ? 4*t**3 : 1-4*(1-t)**3
}

type Segment = {start: Point; end: Point}

export function lane(from:Point,to:Point,inset:number,offset:number):Segment {
  const length=Math.hypot(to.x-from.x,to.y-from.y)||1
  const x=(to.x-from.x)/length, y=(to.y-from.y)/length
  const pad=Math.min(inset,length/3)
  return {
    start:{x:from.x+x*pad+y*offset,y:from.y+y*pad-x*offset},
    end:{x:to.x-x*pad+y*offset,y:to.y-y*pad-x*offset},
  }
}

function trace(path:Segment[],fraction:number) {
  const edges=path.map(({start,end})=>({start,end,length:Math.hypot(end.x-start.x,end.y-start.y)}))
  const length=edges.reduce((sum,edge)=>sum+edge.length,0)
  const pause=length*.075
  let remaining=fraction*(length+pause*(edges.length-1))
  for(const edge of edges) {
    if(remaining<=edge.length+pause) return {edge,distance:Math.min(edge.length,remaining)}
    remaining-=edge.length+pause
  }
  const edge=edges[edges.length-1]
  return {edge,distance:edge.length}
}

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
  const {label,detail}=event.annotation??{label:event.name}
  const lines=detail?.split('\n')??[]
  const width=Math.ceil(Math.max(measure(label,12),...lines.map(line=>measure(line,10))))+16
  const body=lines.length ? 9+15*lines.length : 0
  const darkHeader=['配置','转介','投递'].includes(event.layer)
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