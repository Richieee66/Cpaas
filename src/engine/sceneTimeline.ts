import type { Interaction } from './types'
import { cameraEase } from './camera'

export function sceneTimeline(events:readonly Interaction[]) {
  const visible = new Set([events[0]?.from])
  return events.map((event,index)=>{
    const before = [...visible]
    if(events[index-1]?.stage !== event.stage){
      for(const item of events){
        if(item.stage !== event.stage) continue
        visible.add(item.from).add(item.to)
        if(item.delivery) visible.add(item.delivery.from).add(item.delivery.to)
      }
    }
    const shown = [...visible]
    const added = shown.slice(before.length)
    const focus = index===0 ? 1600 : 0
    const draw = added.length ? 495 + 200*(added.length-1) + 650 : 0
    return {before,shown,added,focus,draw,lead:focus+(draw ? draw+520+300+450 : 0)}
  })
}

export type Transition = ReturnType<typeof sceneTimeline>[number] & {ms:number;noteMs:number}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))

// Enhanced focus / show actions. Ordinary packets keep the accumulated scene.
export function sceneMotion(action?:Transition) {
  const opening=action && action.ms<action.focus
  const time=action ? action.ms-action.focus : 0
  const camera=opening ? (action.ms-250)/1100 : time/1100
  return {
    moving:!!action && action.ms<action.lead,
    from:opening ? undefined : action?.before,
    to:opening ? action.before : action?.shown,
    zoom:cameraEase(clamp(camera)),
    node(index:number){
      if(!action || action.before.includes(index)) return {opacity:1,y:0,ring:1}
      if(opening){
        const t=clamp((action.ms-120-index*70)/380)
        return {opacity:1-t,y:-30*t**3,ring:1}
      }
      const i=action.added.indexOf(index)
      if(i<0) return {opacity:0,y:0,ring:1}
      const elapsed=time-495-i*200
      const t=clamp(elapsed/650)
      return {opacity:clamp(t*2.4),y:46*(2.2*(t-1)**3+1.2*(t-1)**2),ring:clamp((elapsed-650)/700)}
    },
    lane(a:number,b:number){
      if(!action) return 1
      if(opening) return 1-clamp(action.ms/300)**3
      if(!action.shown.includes(a)||!action.shown.includes(b)) return 0
      if(action.before.includes(a)&&action.before.includes(b)) return 1
      return 1-(1-clamp((time-action.draw)/520))**3
    },
  }
}
