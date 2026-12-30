import { clock, tween, type Token } from './clock'

export interface Cue {
  type: 'focus' | 'show' | 'note' | 'packet'
  stage: number
  quick?: boolean
}

export interface Track {
  cues: Cue[]
  restore: (count: number, token: Token) => void
  run: (index: number, token: Token, draw: (progress: number) => void) => Promise<void>
  gap: (index: number) => number
}

export function createPlayer(stages: readonly number[]) {
  const last = stages.length - 1
  const listeners = new Set<() => void>()
  let state = { cursor: -1, progress: 1, playing: false }
  let track: Track | undefined
  let token = { cancelled: false }
  let packets: number[] = []
  let next = 0
  let running = false
  let stopStage: number | undefined
  let entry = -1

  function publish(cursor: number, progress: number, playing = state.playing) {
    if (state.cursor === cursor && state.progress === progress && state.playing === playing) return
    state = { cursor, progress, playing }
    listeners.forEach(fn => fn())
  }

  function cancel() {
    token.cancelled = true
    token = { cancelled: false }
    running = false
    clock.resume()
  }

  async function run() {
    if (!track || running || !state.playing) return
    running = true
    const current = token
    const { cues, run: animate, gap } = track
    while (next < cues.length) {
      const index = next
      const cue = cues[index]
      const following = cues[index + 1]
      const cursor = cue.type === 'note' ? state.cursor : nextPacket(index)
      publish(cursor, cue.type === 'note' ? state.progress : 0)
      await animate(index, current, value => {
        if (!current.cancelled) publish(cursor, value)
      })
      if (current.cancelled) return
      next++
      const stop = !following || (cue.stage === stopStage && following.stage !== stopStage)
      const arrived = cue.type === 'packet' || cue.type === 'note'
      const progress = arrived ? (following?.type === 'note' ? .95 : 1) : 0
      publish(cursor, progress, !stop && state.playing)
      if (stop) {
        stopStage = undefined
        running = false
        return
      }
      const wait = gap(index)
      if (wait) await tween(wait, current)
      if (current.cancelled) return
    }
    running = false
  }

  function nextPacket(index: number) {
    const cursor = packets.findIndex(position => position >= index)
    return cursor < 0 ? last : cursor
  }

  function restore() {
    if (!track) return
    next = entry < 0 ? 0 : packets[entry] + 1
    if (stopStage !== undefined) next = track.cues.findIndex(cue => cue.stage === stopStage)
    else while (track.cues[next]?.type === 'note') next++
    track.restore(next, token)
    void run()
  }

  function seek(index: number) {
    if (index === -1 && state.cursor === -1 && !state.playing && !running) return
    cancel()
    entry = Math.max(-1, Math.min(last, index))
    stopStage = undefined
    publish(entry, 1, false)
    restore()
  }

  function playStage(first: number) {
    cancel()
    entry = first
    stopStage = stages[first]
    publish(first, 0, true)
    restore()
  }

  function pause() {
    if (!state.playing) return
    clock.pause()
    publish(state.cursor, state.progress, false)
  }

  function toggle() {
    if (state.playing) return pause()
    if (state.cursor === last && state.progress === 1) {
      cancel()
      entry = -1
      stopStage = undefined
      publish(-1, 1, true)
      restore()
      return
    }
    clock.resume()
    publish(state.cursor, state.progress, true)
    void run()
  }

  return {
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => { listeners.delete(fn) }
    },
    snapshot: () => state,
    seek, playStage, pause, toggle,
    attach(source: Track) {
      track = source
      packets = source.cues.flatMap((cue, i) => cue.type === 'packet' ? [i] : [])
      if (packets.length !== stages.length || packets.some((i, row) => source.cues[i].stage !== stages[row])) {
        throw new Error('动画事件与课程报文的阶段不匹配')
      }
      restore()
      return () => {
        cancel()
        track = undefined
      }
    },
  }
}

export type Player = ReturnType<typeof createPlayer>
