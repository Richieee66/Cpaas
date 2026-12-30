import type { Token } from './clock'
import type { Cue, Track } from './player'

type Action = Omit<Cue, 'stage'> & { [key: string]: unknown }
export interface Script {
  start: object
  steps: { events: Action[] }[]
  nodes: unknown
  labels: unknown
  links?: unknown
}

export interface Renderer {
  snapshot(): unknown
  clear(): void
  overview(nodes: unknown, labels: unknown, links?: unknown): void
  morph(snapshot: unknown, token: Token): void
  apply(action: Action): void
  run(action: Action, token: Token): Promise<void>
  dispose(): void
}

export function referenceTrack(lesson: Script, svg: Renderer): Track {
  const cues = [
    { ...lesson.start, type: 'focus' as const, stage: 0 },
    ...lesson.steps.flatMap((step, stage) => step.events.map(action => ({ ...action, stage }))),
  ]
  return {
    cues,
    restore(count, token) {
      svg.clear()
      const before = svg.snapshot()
      if (!count) svg.overview(lesson.nodes, lesson.labels, lesson.links)
      else cues.slice(0, count).forEach(action => svg.apply(action))
      svg.morph(before, token)
    },
    run: (index, token) => svg.run(cues[index], token),
    gap(index) {
      const current = cues[index]
      const next = cues[index + 1]
      if (current.stage !== next.stage) return 1100
      return current.quick && next.quick ? 120 : 450
    },
  }
}
