import { useCallback, useLayoutEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { Course } from '../lessons'
import { sceneTimeline } from './sceneTimeline'
import { clock, tween } from './clock'
import { createPlayer, type Track } from './player'

export const speeds = [0.5, 1, 1.5, 2] as const

export function sceneTrack(course: Course) {
  const { scene, events } = course
  const plan = 'layout' in scene && scene.layout === 'dns' ? [] : sceneTimeline(events)
  const timing = events.map((event, i) => {
    const lead = plan[i]?.lead ?? 0
    const travel = (event.durationMs ?? 1900) / 1.43
    const noteStart = lead + travel
    const notes = event.afterNotes
    const duration = noteStart + (notes ? notes.labels.length * notes.intervalMs : 0)
    return { lead, travel, noteStart, duration }
  })
  const track: Track = {
    cues: events.map(event => ({ type: 'packet', stage: event.stage })),
    restore() {},
    gap: () => 0,
    run: (i, token, draw) => tween(timing[i].duration, token, draw),
  }
  return { track, timing, plan }
}

export function usePlayback(course: Course) {
  const { events, diagram } = course
  const [speed, setSpeed] = useState<number>(() => {
    const saved = Number(localStorage.getItem('playback-speed'))
    return speeds.find(value => value === saved) ?? 1
  })
  const player = useMemo(() => createPlayer(events.map(e => e.stage)), [events])
  const scene = useMemo(() => diagram === 'scene' ? sceneTrack(course) : null, [course, diagram])
  const { cursor, progress, playing } = useSyncExternalStore(player.subscribe, player.snapshot)
  useLayoutEffect(() => { clock.setSpeed(speed) }, [speed])
  useLayoutEffect(() => {
    if (scene) return player.attach(scene.track)
  }, [player, scene])

  const changeSpeed = useCallback((value: number) => {
    if (!speeds.some(speed => speed === value)) return
    setSpeed(value)
    localStorage.setItem('playback-speed', String(value))
  }, [])

  const complete = cursor === events.length - 1 && progress === 1
  const action = scene?.plan[cursor]
  const timing = scene?.timing[cursor]
  const ms = timing ? progress * timing.duration : 0
  const transition = action && timing && { ...action, ms, noteMs: ms - timing.noteStart }
  const packet = timing && progress < 1
    ? Math.min(events[cursor].afterNotes ? 1 - Number.EPSILON : 1, Math.max(0, (ms - timing.lead) / timing.travel))
    : progress
  return { player, cursor, progress: packet, playing, speed, complete, transition, changeSpeed }
}
