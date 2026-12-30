import type { Point } from './types'
export type { Point } from './types'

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

export function route(from: Point, to: Point, offset=0, via:readonly Point[]=[], inset=58) {
  const points = [from, ...via, to]
  const legs = points.slice(1).map((end,i) => lane(points[i],end,inset,offset))
  return { start:legs[0].start, end:legs[legs.length-1].end, legs, path:routePath(legs) }
}

export function routePath(legs: Segment[], fraction=1) {
  return legs.map(({start,end}) => {
    const x = fraction===1 ? end.x : start.x+(end.x-start.x)*fraction
    const y = fraction===1 ? end.y : start.y+(end.y-start.y)*fraction
    return `M ${start.x} ${start.y} L ${x} ${y}`
  }).join(' ')
}
