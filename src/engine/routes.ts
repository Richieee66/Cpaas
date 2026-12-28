import type { Actor } from './types'

export type Point = {x:number; y:number}

export type Segment = {start: Point; end: Point}

export function lane(from:Point,to:Point,inset:number,offset:number):Segment {
  const length=Math.hypot(to.x-from.x,to.y-from.y)||1
  const x=(to.x-from.x)/length, y=(to.y-from.y)/length
  const pad=Math.min(inset,length/3)
  return {
    start:{x:from.x+x*pad+y*offset,y:from.y+y*pad-x*offset},
    end:{x:to.x-x*pad+y*offset,y:to.y-y*pad-x*offset},
  }
}

export function trace(path:Segment[],fraction:number) {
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

export function route(from: Actor, to: Actor,offset=0) {
  const {start,end}=lane(from,to,58,offset)
  return { start, end, path: `M ${start.x} ${start.y} L ${end.x} ${end.y}` }
}
