export type ActorKind = 'application' | 'platform' | 'gateway' | 'database' | 'network' | 'mobile'
export type PacketKind = 'request' | 'response' | 'message' | 'connection'

export interface Actor {
  id: string
  name: string
  description: string
  kind: ActorKind
  x: number
  y: number
}

export interface SceneEvent {
  from: number
  to: number
  name: string
  payload?: string
  packetKind: PacketKind
  durationMs?: number
}

export interface Scene {
  actors: readonly Actor[]
  events: readonly SceneEvent[]
  regions?: readonly { label: string; x: number; y: number; width: number; height: number }[]
}

export const timeline = {
  focus: [0, .27],
  reveal: [.16, .40],
  link: [.23, .45],
  travel: [.45, .78],
  arrival: [.78, 1],
} as const

export function ramp(value: number, [start, end]: readonly [number, number]) {
  return Math.max(0, Math.min(1, (value - start) / (end - start)))
}

export function smooth(value: number) {
  return value * value * (3 - 2 * value)
}

export function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount
}

// Protocol Explorer's cubic-bezier(0.16, 1, 0.3, 1), evaluated on the shared clock.
// Solve x(t) before reading y(t); using the polynomial directly changes its timing.
export function easeOut(value: number) {
  const x = Math.max(0, Math.min(1, value))
  let low = 0, high = 1
  for (let i = 0; i < 16; i++) {
    const t = (low + high) / 2, u = 1 - t
    const at = 3 * u * u * t * .16 + 3 * u * t * t * .3 + t * t * t
    if (at < x) low = t
    else high = t
  }
  const t = (low + high) / 2
  return x === 0 || x === 1 ? x : 1 - (1 - t) ** 3
}
