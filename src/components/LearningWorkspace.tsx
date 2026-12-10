'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Keyboard, Layers, ListTree, Maximize, Moon, PanelLeft, PanelsTopLeft, Sun } from 'lucide-react'
import { events, lesson, scene, spec, stages } from '../smpp'
import { timeline } from '../animation'
import { speeds, usePlayback } from '../hooks/usePlayback'
import { SequenceDiagram } from './SequenceDiagram'
import { PacketInspector } from './PacketInspector'
import { Topology } from '../Topology'
import { PacketRecords } from './PacketRecords'
import { LessonSearch } from './LessonSearch'

const last = events.length - 1

export default function LearningWorkspace() {
  const { cursor, playing, speed, progress, complete, seek, toggle, changeSpeed, pause } = usePlayback(events)
  const [view, setView] = useState<'topology' | 'sequence'>('topology')
  const [dark, setDark] = useState(false)
  const [inspect, setInspect] = useState<number | null>(null)
  const [diagramOnly, setDiagramOnly] = useState(false)
  const [sidebarHidden, setSidebarHidden] = useState(false)
  const [courseOpen, setCourseOpen] = useState(true)
  const [category, setCategory] = useState('全部')
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')
  const current = events[cursor]
  const stage = current && stages[current.stage]
  const roles = scene.actors
  const statusCursor = progress < timeline.arrival[0] ? cursor - 1 : cursor
  const status = events.slice(0, Math.max(0, statusCursor + 1)).reverse().find(event => event.status)?.status ?? (cursor < 0 ? '准备就绪' : '等待提交')

  useEffect(() => { setDark(localStorage.getItem('theme') === 'dark') }, [])
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  function changeTheme(value: boolean) { setDark(value); localStorage.setItem('theme', value ? 'dark' : 'light') }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFullscreenError('')
    } catch { setFullscreenError('浏览器未允许全屏，请使用 F11。') }
  }
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target
      if (inspect !== null || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || (target instanceof HTMLElement && target.closest('button, a, input, select, textarea, summary, [contenteditable]'))) return
      switch (event.key.toLowerCase()) {
        case ' ': event.preventDefault(); toggle(); break
        case 'arrowleft': event.preventDefault(); seek(cursor - 1); break
        case 'arrowright': event.preventDefault(); seek(cursor + 1); break
        case 'v': setView(value => value === 'topology' ? 'sequence' : 'topology'); break
        case 'l': setSidebarHidden(value => !value); break
        case 'd': setDiagramOnly(value => !value); break
        case 'f': void toggleFullscreen(); break
        case '?': setShowShortcuts(value => !value); break
        case 'escape': setShowShortcuts(false); seek(-1); break
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })
  function openEvent(index: number) { pause(); setInspect(index) }

  return <>
    <header className="global-header">
      <div className="brand"><span className="brand-mark"><img src="/reference/protocol-explorer/logo.svg" alt="" width="40" height="40"/></span><div><h1>CPaaS <em>EXPLORER</em></h1><span>通信协议实验室 · 让每一次传递可见</span></div></div>
      <div className="osi-indicator"><div>OSI LAYER <strong>APPLICATION</strong></div><div className="osi-levels">{[1, 2, 3, 4, 5, 6, 7].map(level => <span key={level} className={level === 7 ? 'active' : ''} title={`第 ${level} 层${level === 7 ? ' · 应用层' : ''}`}>{level}</span>)}</div></div>
      <div className="header-actions">
        <LessonSearch onSelect={seek}/>
        <div className="view-tools" role="group" aria-label="工作台视图">
          <button className="icon-button" onClick={() => setSidebarHidden(!sidebarHidden)} aria-pressed={sidebarHidden} aria-label="切换课程列表" title="课程列表 (L)"><PanelLeft size={17}/></button>
          <button className="icon-button" onClick={() => setDiagramOnly(!diagramOnly)} aria-pressed={diagramOnly} aria-label={diagramOnly ? '退出专注视图' : '专注视图'} title="专注视图 (D)"><PanelsTopLeft size={17}/></button>
          <button className="icon-button" onClick={toggleFullscreen} aria-label="全屏" title="全屏 (F)"><Maximize size={17}/></button>
          <button className="icon-button" onClick={() => setShowShortcuts(!showShortcuts)} aria-label="键盘快捷键" aria-expanded={showShortcuts} title="快捷键 (?)"><Keyboard size={17}/></button>
        </div>
        <a className="design-credit" href="https://protocol-explorer-alpha.vercel.app/" target="_blank" rel="noreferrer"><small>DESIGN REFERENCE</small><span>Protocol Explorer ↗</span></a>
        <div className="theme-tools" role="group" aria-label="主题"><button className="icon-button" onClick={() => changeTheme(false)} aria-pressed={!dark} aria-label="浅色主题"><Sun size={16}/></button><button className="icon-button" onClick={() => changeTheme(true)} aria-pressed={dark} aria-label="深色主题"><Moon size={16}/></button></div>
      </div>
    </header>
    {showShortcuts && <div className="shortcuts" role="region" aria-label="播放快捷键"><strong>键盘快捷键</strong>{[['空格', '播放 / 暂停'], ['← / →', '上一步 / 下一步'], ['V', '切换图表'], ['L', '课程列表'], ['D', '专注视图'], ['F', '全屏'], ['Esc', '返回总览']].map(([key, text]) => <span key={key}><kbd>{key}</kbd>{text}</span>)}</div>}
    {fullscreenError && <div className="fullscreen-message" role="status" onClick={() => setFullscreenError('')}>{fullscreenError}</div>}
    <main className={`workspace ${diagramOnly ? 'diagram-only' : ''} ${sidebarHidden ? 'sidebar-hidden' : ''}`}>
      <aside className="panel sidebar">
        <h2 className="sidebar-heading">通信协议课程</h2>
        <div className="course-categories" role="group" aria-label="课程分类">{['全部', '短信', '应用层'].map(label => <button key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>{label}<span>1</span></button>)}</div>
        <button className={`lesson ${cursor < 0 ? 'overview' : 'in-progress'}`} aria-expanded={courseOpen} onClick={() => { setCourseOpen(!courseOpen); if (!courseOpen) seek(-1) }}><i className="lesson-dot"/><span><strong>SMPP</strong><small>{lesson.title} · {scene.title}</small></span><ChevronDown size={18} className={courseOpen ? '' : 'collapsed'}/></button>
        {courseOpen && <nav aria-label="学习阶段">{stages.map((item, index) => {
          const done = !!current && (current.stage > index || (current.stage === index && events[cursor + 1]?.stage !== index && progress === 1))
          const selected = current?.stage === index && !done
          return <button key={item.label} className={`stage ${done ? 'completed' : ''} ${selected ? 'selected' : ''} ${playing ? 'is-playing' : ''}`} aria-current={selected ? 'step' : undefined} onClick={() => seek(events.findIndex(event => event.stage === index))}>
            <span className="step" aria-label={done ? '已完成' : selected ? '进行中' : '未开始'}>{done ? <Check size={13} strokeWidth={3}/> : index + 1}</span><span><strong>{item.title}</strong><small>{item.label}</small></span>
          </button>
        })}</nav>}
        <div className="course-note"><span>当前学习路径</span><strong>中国企业 → 英国收信手机</strong><p>HTTPS 接入、SMPP 直连、运营商投递和最终送达回执。</p><button onClick={() => seek(-1)}><ArrowLeft size={13}/> 返回课程总览</button></div>
        <a className="spec-link" href={spec} target="_blank" rel="noreferrer"><BookOpen size={14}/> SMPP v3.4 规范 ↗</a>
      </aside>
      <section className="panel diagram" aria-label="协议交互图">
        <div className="tabs" aria-label="图表视图"><button aria-pressed={view === 'topology'} onClick={() => setView('topology')}><Layers size={14}/>拓扑图</button><button aria-pressed={view === 'sequence'} onClick={() => setView('sequence')}><ListTree size={14}/>时序图</button></div>
        <span className="diagram-status" aria-live="polite"><i/>{status}</span>
        {view === 'topology' ? <div className="canvas"><Topology scene={scene} cursor={cursor} progress={progress}/></div> : <SequenceDiagram actors={roles} events={events} cursor={cursor} onInspect={openEvent}/>}
      </section>
      <aside className="panel details">
        <div className="sidebar-heading"><h2>{stage ? '阶段详情' : '协议概览'}</h2>{stage && <button className="overview-link" onClick={() => seek(-1)}><ArrowLeft size={11}/> 总览</button>}</div>
        <div className="details-body">
          {stage ? <><span className="eyebrow">阶段 {current.stage + 1} / {stages.length}</span><h3>{stage.title}</h3><p className="detail-subtitle">{stage.label}</p><p>{stage.text}</p></> : <><div className="protocol-title"><h3>SMPP</h3><span className="active-tag"><i/>当前课程</span></div><p className="detail-subtitle">Short Message Peer-to-Peer</p><p>{lesson.overview}</p></>}
          {current ? <div className="event-detail"><span className="eyebrow">交互 {cursor + 1} / {events.length}</span><h4>{current.title}</h4><p>{current.summary}</p><dl className="facts"><div><dt>发送方</dt><dd>{roles[current.from].name}</dd></div><div><dt>接收方</dt><dd>{roles[current.to].name}</dd></div><div><dt>协议</dt><dd>{current.layer}</dd></div></dl><button className="inspect-link" onClick={() => openEvent(cursor)}>查看报文详情 <ArrowRight size={13}/></button></div> : <><dl className="facts">{lesson.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl><div className="assumptions"><span className="eyebrow">示例范围</span><p>{lesson.assumptions}</p></div></>}
          {stage?.glossary && <details className="glossary"><summary>术语和技术细节</summary><dl>{stage.glossary.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl></details>}
        </div>
      </aside>
      <PacketRecords cursor={cursor} progress={progress} playing={playing} complete={complete} speed={speed} speeds={speeds} onSpeed={changeSpeed} onSeek={seek} onToggle={toggle} onInspect={openEvent}/>
    </main>
    <PacketInspector actors={roles} events={events} index={inspect} limit={cursor < 0 ? last : cursor} onChange={setInspect}/>
  </>
}
