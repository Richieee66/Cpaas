export type Token = { cancelled: boolean }

// Parallel camera, device and packet movements share one frame and playback rate.
const frames = new Set<(delta: number) => void>()
let previous = 0
let frame: number | undefined
let paused = false
let speed = 1

function tick(now: number) {
  frame = undefined
  const delta = Math.max(0, Math.min(100, now - previous)) * speed
  previous = now
  for (const update of [...frames]) update(delta)
  schedule()
}

function schedule() {
  if (!paused && frames.size && frame === undefined) {
    frame = requestAnimationFrame(tick)
  }
}

export const clock = {
  setSpeed(value: number) { speed = value },
  pause() {
    paused = true
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
  },
  resume() {
    previous = performance.now()
    paused = false
    schedule()
  },
}

export function tween(duration: number | (() => number), token: Token, draw?: (progress: number) => void) {
  return new Promise<void>(resolve => {
    if (token.cancelled) return resolve()
    let elapsed = 0
    const update = (delta: number) => {
      if (!token.cancelled) {
        elapsed += delta
        const ms = typeof duration === 'function' ? duration() : duration
        const progress = ms > 0 ? Math.min(elapsed / ms, 1) : 1
        draw?.(progress)
        if (progress < 1) return
      }
      frames.delete(update)
      resolve()
    }
    if (!frames.size) previous = performance.now()
    frames.add(update)
    schedule()
  })
}
