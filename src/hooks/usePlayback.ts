'use client'

import { useEffect, useRef, useState } from 'react'
import type { SceneEvent } from '../animation'

export const speeds = [0.5, 1, 1.5, 2] as const
const baseRate = 1.1 * 1.3

export function usePlayback(events: readonly SceneEvent[]) {
  const last = events.length - 1
  const [cursor, setCursor] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<number>(1)
  const [progress, setProgress] = useState(1)
  const [stopAt, setStopAt] = useState<number | null>(null)
  const elapsed = useRef(1)
  const current = events[cursor]
  const complete = cursor === last && progress === 1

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
    if (!playing) return
    const duration = (current?.durationMs ?? 1900) / baseRate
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
  }, [playing, cursor, speed, current, last, stopAt])

  function playStage(first: number, end: number) {
    setStopAt(end)
    position(first, 0)
    setPlaying(true)
  }

  function seek(index: number, limit = last) {
    setStopAt(null)
    setPlaying(false)
    position(Math.max(-1, Math.min(limit, index)), 1)
  }

  function toggle() {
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

  return { cursor, playing, speed, progress, complete, playStage, seek, toggle, changeSpeed, pause: () => setPlaying(false) }
}
