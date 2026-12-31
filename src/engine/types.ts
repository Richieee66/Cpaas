export type Point = {x:number; y:number}

export type ActorKind = 'application' | 'platform' | 'gateway' | 'database' | 'network' | 'mobile' | 'user' | 'queue' | 'review' | 'inbox'
export type PacketKind = 'request' | 'response' | 'message' | 'connection'

export interface Actor {
  id: string
  name: string
  description: string
  kind: ActorKind
  mailRole?: 'outgoing' | 'incoming'
  labelAbove?: boolean
  labelOffsetX?: number
  badge?: 'business' | 'chat'
  x: number
  y: number
}

export interface SceneEvent {
  layer: string
  protocol?: string
  from: number
  to: number
  via?: readonly Point[]
  name: string
  title?: string
  processingLabels?: readonly string[]
  afterNotes?: { actor:number; labels:readonly string[]; intervalMs:number }
  note?: { actor:number; text:string; atStart?:boolean }
  temporaryLink?: boolean
  receipt?: 'sent' | 'delivered' | 'read'
  payload?: string
  chat?: { sender: string; body: string; read?: boolean }
  inbox?: { sender:string; subject:string }
  notification?: { sender: string; body: string }
  seq?: number
  fields?: [name:string,value:string,meaning:string][]
  annotation?: { label: string; detail?: string; showField?: boolean }
  packetKind: PacketKind
  delivery?: { from: number; to: number; start: number; end: number; arrival?: boolean }
  lost?: boolean
  durationMs?: number
}

interface BaseScene {
  actors: readonly Actor[]
  events: readonly SceneEvent[]
  regions?: readonly { label: string; x: number; y: number; width: number; height: number }[]
}

export interface DnsScene extends BaseScene {
  layout: 'dns'
  host: string
  router: Point
  internet: Point
  events: readonly Interaction[]
}

export type Scene = (BaseScene & {layout?: undefined}) | DnsScene

export type Interaction = SceneEvent & {
  summary: string
  title: string
  stage: number
  trackingDetail?: string
  messageState?: string
  json?: string
  time?: string
  bytes?: number
  command?: string
  status?: string
}

export interface Stage {
  facts?: readonly (readonly [string,string])[]
  title: string
  label: string
  text: string
  glossary?: readonly (readonly [string, string])[]
}
