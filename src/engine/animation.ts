import type { SceneEvent } from './types'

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

export function packetCaption(event:SceneEvent) {
  const label=event.annotation?.label || event.title || event.name
  const detail=event.annotation?.detail ?? (event.annotation ? event.payload : undefined) ?? event.name
  const lines=!detail || detail===label ? [] : detail.split('\n')
  if(event.seq!=null) lines.push('Seq: '+event.seq)
  else if(event.annotation?.showField!==false && lines.length<2){
    const field=event.fields?.find(([key,value])=>
      value && !/token|password|secret|auth|key|密码|密钥|令牌/i.test(key) && key.length+value.length<=30 && !detail.includes(value) &&
      !label.includes(value) && !value.includes('\n'))
    if(field) lines.push(field[0]+': '+field[1])
  }
  return {label,lines}
}
