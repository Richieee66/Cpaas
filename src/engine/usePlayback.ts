import { sceneTimeline } from './sceneTimeline'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Interaction } from './types'

export const speeds = [0.5, 1, 1.5, 2] as const
const baseRate = 1.1 * 1.3


export interface MailPlayer {
  seekPacket(index:number):void
  jump(stage:number):void
  speed(value:number):void
  theme(dark:boolean):void
  toggle():void
  pause():void
  dispose():void
}
export interface PlayerHost {
  notify(index:number,progress:number,playing:boolean):void
  attach(player:MailPlayer):void
  detach():void
}

export function usePlayback(events: readonly Interaction[], native=false, staged=false) {
  const plan=useMemo(()=>staged ? sceneTimeline(events) : [],[events,staged])
  const last = events.length - 1
  const [cursor, setCursor] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<number>(1)
  const [progress, setProgress] = useState(1)
  const [stopAt, setStopAt] = useState<number | null>(null)
  const elapsed = useRef(1)
  const current = events[cursor]
  const action=plan[cursor]
  const travel=(current?.durationMs ?? 1900)/baseRate
  const noteStart=travel+(action?.lead ?? 0)
  const after=current?.afterNotes
  const duration=noteStart+(after ? after.labels.length*after.intervalMs : 0)
  const complete = cursor === last && progress === 1


  const player=useRef<MailPlayer|null>(null)
  const initial=useRef({cursor,playing,speed})
  initial.current={cursor,playing,speed}
  const host=useMemo<PlayerHost>(()=>({
    attach(api){
      player.current=api
      const state=initial.current
      api.speed(state.speed)
      if(state.playing) api.jump(events[state.cursor]?.stage ?? 0)
      else api.seekPacket(state.cursor)
    },
    detach(){player.current?.dispose();player.current=null},
    notify(index,value,running){
      position(index,value)
      setPlaying(running)
    },
  }),[events])
  useEffect(()=>{player.current?.speed(speed)},[speed])

  function position(index: number, value: number) {
    elapsed.current = value
    setProgress(value)
    setCursor(index)
  }

  useEffect(() => {
    const saved = Number(localStorage.getItem('playback-speed'))
    setSpeed(speeds.find(value => value === saved) ?? 1)
  }, [])

  useEffect(() => {
    if (native || !playing) return

    let previous = performance.now()
    let frame: number
    function tick(now: number) {
      elapsed.current = Math.min(1, elapsed.current + Math.min(100, Math.max(0, now - previous)) * speed / duration)
      previous = now
      setProgress(elapsed.current)
      if (elapsed.current === 1) {
        if (cursor === last || cursor === stopAt) setPlaying(false)
        else position(cursor + 1, 0)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [duration, native, playing, cursor, speed, current, last, stopAt])

  function playStage(first: number, end: number) {
    if(player.current && events[first]) player.current.jump(events[first].stage ?? 0)
    setStopAt(end)
    position(first, 0)
    setPlaying(true)
  }

  function seek(index: number, limit = last) {
    player.current?.seekPacket(Math.max(-1, Math.min(last,index)))
    setStopAt(null)
    setPlaying(false)
    position(Math.max(-1, Math.min(limit, index)), 1)
  }

  function toggle() {
    if(player.current){player.current.toggle();return}
    if (playing) {
      setPlaying(false)
      return
    }
    if (cursor === stopAt && progress === 1) setStopAt(null)
    if (cursor < 0 || complete) position(0, 0)
    else if (progress === 1) position(cursor + 1, 0)
    setPlaying(true)
  }

  function changeSpeed(value: number) {
    if (!speeds.some(speed => speed === value)) return
    setSpeed(value)
    localStorage.setItem('playback-speed', String(value))
  }

  const ms=progress*duration
  // Keep the row active until the final note finishes, including across pause/resume.
  const packet=action && progress<1 ? Math.min(after ? 1-Number.EPSILON : 1,Math.max(0,(ms-action.lead)/travel)) : progress
  return { transition:action && {...action,ms,noteMs:ms-noteStart}, cursor, playing, speed, progress:packet, complete, playStage, seek, toggle, changeSpeed, host, pause: () => {player.current?.pause();setPlaying(false)} }
}
