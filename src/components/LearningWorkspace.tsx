'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, Check, ChevronRight, CircleHelp, Keyboard, ListTree, Maximize2, Minimize2, Moon, Network, Sun, X } from 'lucide-react'
import { events, scene, spec, stages } from '../smpp'
import { Topology } from '../Topology'
import { PacketRecords } from './PacketRecords'
import { LessonSearch } from './LessonSearch'

const last = events.length - 1
const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4] as const

export default function LearningWorkspace() {
  const [cursor, setCursor] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<number>(1)
  const [view, setView] = useState<'topology' | 'sequence'>('topology')
  const [dark, setDark] = useState(false)
  const [inspect, setInspect] = useState<number | null>(null)
  const [progress, setProgress] = useState(1)
  const [diagramOnly, setDiagramOnly] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const elapsed = useRef(0)
  const modal = useRef<HTMLDialogElement>(null)
  const sequence = useRef<HTMLDivElement>(null)
  const current = events[cursor]
  const complete = cursor === last && progress === 1
  const stage = current && stages[current.stage]
  const packet = inspect === null ? undefined : events[inspect]
  const roles = scene.actors
  const statusCursor = progress < .78 ? cursor - 1 : cursor
  const status = scene.events.slice(0, Math.max(0, statusCursor + 1)).reverse().find(event => event.status)?.status ??
    (cursor < 0 ? '未开始' : '等待提交')

  useEffect(() => {
    if (!playing) return
    const duration = current?.durationMs ?? 2300
    let previous = performance.now()
    let frame: number
    function tick(now: number) {
      elapsed.current = Math.min(1, elapsed.current + Math.max(0, now - previous) * speed / duration)
      previous = now
      setProgress(elapsed.current)
      if (elapsed.current === 1) {
        if (cursor === last) {
          setPlaying(false)
        } else {
          elapsed.current = 0
          setProgress(0)
          setCursor(cursor + 1)
        }
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, cursor, speed, current])

  useEffect(() => {
    const saved = Number(localStorage.getItem('playback-speed'))
    setSpeed(speeds.find(value => value === saved) ?? 1)
    setDark(localStorage.getItem('theme') === 'dark')
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  function changeSpeed(value: number) {
    setSpeed(value)
    localStorage.setItem('playback-speed', String(value))
  }

  function toggleTheme() {
    setDark(!dark)
    localStorage.setItem('theme', dark ? 'light' : 'dark')
  }

  useEffect(() => {
    if (inspect !== null && !modal.current?.open) modal.current?.showModal()
    if (inspect === null && modal.current?.open) modal.current.close()
  }, [inspect])

  useEffect(() => {
    sequence.current?.querySelector('.active-event')?.scrollIntoView({ block: 'nearest', container: 'nearest' } as ScrollIntoViewOptions)
  }, [cursor, view])

  function seek(index: number) {
    setPlaying(false)
    elapsed.current = 1
    setProgress(1)
    setCursor(Math.max(-1, Math.min(last, index)))
  }

  function toggle() {
    if (playing) {
      setPlaying(false)
      return
    }
    if (cursor < 0 || (cursor === last && progress === 1)) {
      elapsed.current = 0
      setProgress(0)
      setCursor(0)
    }
    setPlaying(true)
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target
      if (inspect !== null || event.ctrlKey || event.metaKey || event.altKey ||
        (target instanceof HTMLElement && target.closest('dialog, button, a, input, select, textarea, summary, [contenteditable]'))) return
      switch (event.key) {
        case ' ': event.preventDefault(); toggle(); break
        case 'ArrowLeft': event.preventDefault(); seek(cursor - 1); break
        case 'ArrowRight': event.preventDefault(); seek(cursor + 1); break
        case 'v': case 'V': setView(value => value === 'topology' ? 'sequence' : 'topology'); break
        case 'Escape': setShowShortcuts(false); seek(-1); break
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  function openEvent(index: number) {
    setPlaying(false)
    setInspect(index)
  }

  return (
    <>
      <header className="global-header">
        <div className="brand"><span className="brand-icon"><img src="/devices/brand.svg" width="32" height="32" alt=""/></span><span>通信协议实验室<small>CPaaS PROTOCOL LAB</small></span></div>
        <div className="header-actions">
          <LessonSearch onSelect={seek}/>
          <button className="icon-button" onClick={() => setShowShortcuts(!showShortcuts)} aria-label="键盘快捷键" aria-expanded={showShortcuts} title="键盘快捷键"><Keyboard size={18}/></button>
          <button className="icon-button" onClick={() => setDiagramOnly(!diagramOnly)} aria-pressed={diagramOnly} aria-label={diagramOnly ? '退出专注视图' : '专注视图'} title={diagramOnly ? '退出专注视图' : '专注视图'}>{diagramOnly ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
          <a className="icon-button" href={spec} target="_blank" rel="noreferrer" aria-label="SMPP v3.4 规范" title="SMPP v3.4 规范"><BookOpen size={18}/></a>
          <button className="icon-button" onClick={toggleTheme} aria-label={dark ? '浅色主题' : '深色主题'} title={dark ? '浅色主题' : '深色主题'}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
        </div>
      </header>
      {showShortcuts && <div className="shortcuts" role="region" aria-label="播放快捷键"><strong>播放快捷键</strong><span><kbd>空格</kbd> 播放或暂停</span><span><kbd>←</kbd><kbd>→</kbd> 上一步或下一步</span><span><kbd>V</kbd> 切换图表</span><span><kbd>Esc</kbd> 返回总览</span></div>}
      <main className={`workspace ${diagramOnly ? 'diagram-only' : ''}`}>
        <aside className="panel sidebar">
          <div className="sidebar-heading"><BookOpen size={16}/> 课程导航</div>
          <button className={`lesson ${cursor < 0 ? 'overview' : ''}`} onClick={() => seek(-1)}>
            <span className="lesson-icon"><Network size={20}/></span><span><strong>国际短信投递</strong><small>英国本地收信</small></span><ChevronRight size={16}/>
          </button>
          <nav aria-label="学习阶段">
            {stages.map((item, index) => <button key={item.label} className={`stage ${current?.stage === index ? 'selected' : ''}`} aria-current={current?.stage === index ? 'step' : undefined} onClick={() => seek(events.findIndex(event => event.stage === index))}><span className="step">{current && (current.stage > index || complete) ? <Check size={13}/> : index + 1}</span><span>{item.title}<small>{item.label}</small></span></button>)}
          </nav>
        </aside>
        <section className="panel diagram">
          <div className="panel-header">
            <div><h1>国际短信投递</h1><p>{scene.title} <span>·</span> HTTPS → SMPP</p></div>
            <div className="tabs" aria-label="图表视图">
              <button aria-pressed={view === 'topology'} onClick={() => setView('topology')}><Network size={15}/> 拓扑图</button>
              <button aria-pressed={view === 'sequence'} onClick={() => setView('sequence')}><ListTree size={15}/> 时序图</button>
            </div>
          </div>
          {view === 'topology' ? <div className="canvas">
            <Topology scene={scene} cursor={cursor} progress={progress}/>
            <div className="scene-caption" aria-live="polite">
              <strong>{current?.title ?? current?.name ?? '从企业应用到收信手机'}</strong>
              <span>{current ? `${roles[current.from].name} → ${roles[current.to].name}${current.payload ? ' · ' + current.payload : ''}` :
                '中国企业给英国注册用户发订单通知，手机在英国本地收信。'}</span>
            </div>
          </div> : <div className="sequence" ref={sequence}>
            <div className="lifelines">{roles.map(role => <span key={role.id}><code>{role.id}</code><small>{role.name}</small></span>)}</div>
            {events.map((event, index) => {
              const left = Math.min(event.from, event.to)
              const right = Math.max(event.from, event.to)
              return <div key={index} className={`sequence-row ${cursor === index ? 'active-event' : ''} ${cursor < index ? 'pending' : ''}`}>
                <button disabled={cursor < index} onClick={() => openEvent(index)} style={{ left: `${(left + 0.5) * 100 / roles.length}%`, width: `${(right - left) * 100 / roles.length}%` }} className={`message layer-${event.layer} ${event.from > event.to ? 'back' : ''}`}><code>{event.title ?? event.name}</code></button>
              </div>
            })}
          </div>}
          <div className="diagram-footer"><span><i className="dot layer-HTTPS"/> HTTPS</span><span><i className="dot layer-SMPP"/> SMPP</span><span><i className="dot layer-MAP"/> 运营商信令（MAP）</span><span><i className="dot layer-投递"/> 手机投递</span><span className="live-status">{status}</span></div>
        </section>
        <aside className="panel details">
          <div className="sidebar-heading"><CircleHelp size={16}/> {stage ? '阶段说明' : '协议概览'}{stage && <button className="overview-link" onClick={() => seek(-1)}>总览</button>}</div>
          <div className="details-body">
            <span className="tag">{stage?.label ?? 'HTTPS → SMPP'}</span>
            <h2>{stage?.title ?? '企业给海外用户发短信'}</h2>
            <p>{stage?.text ?? '企业经 HTTPS 把短信交给平台，平台经 SMPP 直连英国运营商。英国运营商查到本地投递路由后，把短信送到收件手机。'}</p>
            {current ? <div className="callout"><strong>{current.title ?? current.name}</strong><p>{current.summary}</p><button onClick={() => openEvent(cursor)}>查看交互详情 <ArrowRight size={14}/></button></div> :
              <dl className="facts"><div><dt>企业接入</dt><dd>HTTPS API</dd></div><div><dt>运营商直连</dt><dd>SMPP v3.4</dd></div><div><dt>场景</dt><dd>国际短信</dd></div></dl>}
            {current && current.stage % 3 === 1 && <details className="glossary"><summary>术语和技术细节</summary><dl>
              <dt>GSM</dt><dd>此处用经典 2G 网络举例。实际网络可能采用其他短信投递架构。</dd>
              <dt>SMS-GMSC</dt><dd>运营商短信网关，负责查询路由和转发。</dd>
              <dt>HLR</dt><dd>归属运营商的号码登记库，返回网络路由信息。</dd>
              <dt>MSC</dt><dd>负责联系手机的当地运营商网络节点。本例由英国网络提供服务。</dd>
            </dl></details>}
          </div>
        </aside>
        <PacketRecords cursor={cursor} playing={playing} complete={complete} speed={speed} speeds={speeds}
          onSpeed={changeSpeed} onSeek={seek} onToggle={toggle} onInspect={openEvent}/>
      </main>
      <dialog ref={modal} onClose={() => setInspect(null)} aria-labelledby="inspect-title">
        {packet && <>
          <div className="dialog-header"><div><span className="tag">{packet.layer} · {roles[packet.from].id} → {roles[packet.to].id}</span><h2 id="inspect-title">{packet.name}</h2></div><button className="icon-button" onClick={() => setInspect(null)} aria-label="关闭详情"><X size={20}/></button></div>
          <p>{packet.summary}</p>
          {(packet.command || packet.fields) && <dl className="packet-fields">
            {packet.command && <>
            <div><dt>command_id</dt><dd>{packet.command}</dd></div>
            <div><dt>command_status</dt><dd>0x00000000 {packet.name.endsWith('_resp') ? '· ESME_ROK' : '· 请求保留值'}</dd></div>
            <div><dt>sequence_number</dt><dd>{packet.seq}</dd></div>
            </>}
            {packet.fields?.map(([name, value, meaning]) => <div key={name}><dt>{name}</dt><dd>{value}<small>{meaning}</small></dd></div>)}
          </dl>}
          <div className="dialog-nav">
            <button disabled={inspect === 0} onClick={() => setInspect((inspect ?? 0) - 1)}>上一条</button>
            <button disabled={inspect === (cursor < 0 ? last : cursor)} onClick={() => setInspect((inspect ?? 0) + 1)}>下一条</button>
          </div>
        </>}
      </dialog>
    </>
  )
}
