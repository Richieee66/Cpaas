export type ActorKind = 'application' | 'platform' | 'gateway' | 'database' | 'network' | 'mobile' | 'user' | 'queue' | 'review'
export type PacketKind = 'request' | 'response' | 'message' | 'connection'

export interface Actor {
  id: string
  name: string
  description: string
  kind: ActorKind
  badge?: 'business' | 'chat'
  x: number
  y: number
}

export interface SceneEvent {
  layer: string
  from: number
  to: number
  name: string
  temporaryLink?: boolean
  receipt?: 'sent' | 'delivered' | 'read'
  payload?: string
  chat?: { sender: string; body: string; read?: boolean }
  notification?: { sender: string; body: string }
  annotation?: { label: string; detail?: string }
  packetKind: PacketKind
  delivery?: { from: number; to: number; start: number; end: number; arrival?: boolean }
  lost?: boolean
  durationMs?: number
}

export interface Scene {
  actors: readonly Actor[]
  events: readonly SceneEvent[]
  regions?: readonly { label: string; x: number; y: number; width: number; height: number }[]
}

export const timeline = {
  focus: [0, .32],
  reveal: [.10, .33],
  travel: [.30, .78],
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
