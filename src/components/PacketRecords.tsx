import { ChevronDown, Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { events, scene } from '../smpp'

interface Props {
  cursor: number
  playing: boolean
  complete: boolean
  speed: number
  speeds: readonly number[]
  onSpeed: (speed: number) => void
  onSeek: (cursor: number) => void
  onToggle: () => void
  onInspect: (cursor: number) => void
}

const last = events.length - 1

export function PacketRecords({ cursor, playing, complete, speed, speeds, onSpeed, onSeek, onToggle, onInspect }: Props) {
  const table = useRef<HTMLDivElement>(null)
  const { actors: roles } = scene
  const visibleEvents = cursor < 0 ? events : events.slice(0, cursor + 1)

  useEffect(() => {
    if (table.current) table.current.scrollTop = cursor < 0 ? 0 : table.current.scrollHeight
  }, [cursor])

  return (
  <section className="panel records">
    <div className="records-heading">
      <div className="records-title"><h2>交互记录</h2><span className="clock">{cursor < 0 ? `预览 ${events.length} 条` : `${cursor + 1} / ${events.length}`}</span></div>
      <div className="player" role="group" aria-label="播放控制">
        <label className="speed-control" title="调整播放倍速">
          <span>倍速</span>
          <select aria-label="播放倍速" value={speed} onChange={event => onSpeed(Number(event.target.value))}>
            {speeds.map(value => <option key={value} value={value}>{value}×</option>)}
          </select>
          <ChevronDown aria-hidden="true" size={13}/>
        </label>
        <button className="icon-button" onClick={() => onSeek(cursor - 1)} disabled={cursor < 0} aria-label="上一步" title="上一步"><StepBack size={16}/></button>
        <button className="primary" onClick={onToggle}>{playing ? <Pause size={16}/> : complete ? <RotateCcw size={16}/> : <Play size={16}/>} {playing ? '暂停' : complete ? '重播' : '播放'}</button>
        <button className="icon-button" onClick={() => onSeek(cursor + 1)} disabled={cursor === last} aria-label="下一步" title="下一步"><StepForward size={16}/></button>
        <button className="icon-button" onClick={() => onSeek(-1)} disabled={cursor < 0} aria-label="重置" title="重置"><RotateCcw size={16}/></button>
      </div>
    </div>
    <div className="scrubber"><input type="range" min={-1} max={last} value={cursor} onChange={event => onSeek(Number(event.target.value))} aria-label="播放进度"/><span className="clock">{cursor < 0 ? '总览' : `第 ${cursor + 1} 条`}</span></div>
    <div className="table-wrap" ref={table}>
      <table><thead><tr><th scope="col">序号</th><th scope="col">协议</th><th scope="col">交互</th><th scope="col">来源</th><th scope="col">去向</th><th scope="col">序列号</th></tr></thead><tbody>
        {visibleEvents.map((event, index) => <tr key={index} className={index === cursor ? 'current-row' : ''}><td>{index + 1}</td><td><span className={`dot layer-${event.layer}`}/> {event.layer}</td><td><button onClick={() => onInspect(index)}>{event.name}</button></td><td>{roles[event.from].id}</td><td>{roles[event.to].id}</td><td>{event.seq ?? '—'}</td></tr>)}
      </tbody></table>
    </div>
  </section>
  )
}
