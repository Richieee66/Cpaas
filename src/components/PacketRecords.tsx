import { ChevronDown, Pause, Play, RotateCcw, StepBack } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Course } from '../lessons'
import { timeline } from '../engine/animation'

interface Props {
  course: Course
  cursor: number
  progress: number
  playing: boolean
  complete: boolean
  speed: number
  speeds: readonly number[]
  onSpeed: (speed: number) => void
  onSeek: (cursor: number) => void
  onToggle: () => void
  onInspect: (cursor: number) => void
}



export function PacketRecords({ course, cursor, progress, playing, complete, speed, speeds, onSpeed, onSeek, onToggle, onInspect }: Props) {
  const table = useRef<HTMLDivElement>(null)
  const { events, lesson, scene } = course
  const last = events.length - 1
  const { actors: roles } = scene
  const visibleEvents = cursor < 0 ? events : events.slice(0, cursor + (progress >= timeline.arrival[0] ? 1 : 0))

  useEffect(() => {
    if (table.current) table.current.scrollTop = cursor < 0 ? 0 : table.current.scrollHeight
  }, [cursor, visibleEvents.length])

  return (
  <section className="panel records">
    <div className="records-heading">
      <div className="records-title"><h2>报文流</h2><span className="clock">{cursor < 0 ? `预览 ${events.length} 条` : `${visibleEvents.length} / ${events.length}`}</span></div>
      <div className="colour-key" aria-label="协议图例">{lesson.layers.map(layer => <span key={layer.id}><i className={`dot layer-${layer.id}`}/>{layer.id}</span>)}{course.legend && <small>{course.legend}</small>}</div>
      <div className="player" role="group" aria-label="播放控制">
        <label className="speed-control" title="调整播放倍速">
          <select aria-label="播放倍速" value={speed} onChange={event => onSpeed(Number(event.target.value))}>
            {speeds.map(value => <option key={value} value={value}>{value}×</option>)}
          </select>
          <ChevronDown aria-hidden="true" size={13}/>
        </label>
        <button className="icon-button" onClick={() => onSeek(cursor - 1)} disabled={cursor < 0} aria-label="上一步" title="上一步"><StepBack size={16}/></button>
        <button className="primary" onClick={onToggle}>{playing ? <Pause size={16}/> : complete ? <RotateCcw size={16}/> : <Play size={16}/>} {playing ? '暂停' : complete ? '重播' : '播放'}</button>
        <button className="step-forward" onClick={() => onSeek(cursor + 1)} disabled={cursor === last} aria-label="下一步" title="下一步">单步</button>
        <button className="icon-button" onClick={() => onSeek(-1)} disabled={cursor < 0} aria-label="重置" title="重置"><RotateCcw size={16}/></button>
      </div>
    </div>
    <div className="table-wrap" ref={table}>
      <table>
        <thead><tr>
          {['序号','来源','去向','协议','报文内容','交互说明'].map(column =>
            <th key={column} scope="col">{column}</th>
          )}
        </tr></thead>
        <tbody>
          {visibleEvents.map((event, index) => (
            <tr key={index} className={index === cursor ? 'current-row' : ''}>
              <td><span className={`packet-number layer-${event.layer}`}>{index + 1}</span></td>
              <td>{roles[event.from].id}</td>
              <td>{roles[event.to].id}</td>
              <td>{event.protocol || course.protocol || event.layer}</td>
              <td><button onClick={() => onInspect(index)}>{event.name}</button></td>
              <td>{event.title}</td>
            </tr>
          ))}
          {!visibleEvents.length && <tr><td colSpan={6}>等待报文到达接收方…</td></tr>}
        </tbody>
      </table>
    </div>
    <div className="scrubber"><input type="range" min={-1} max={last} value={cursor} onChange={event => onSeek(Number(event.target.value))} aria-label="播放进度"/><span className="clock">{cursor < 0 ? '总览' : `第 ${cursor + 1} 条`}</span></div>
  </section>
  )
}
