'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Keyboard, Layers, ListTree, Maximize, Moon, PanelLeft, PanelsTopLeft, Sun } from 'lucide-react'
import { courses } from '../courses'
import { timeline } from '../animation'
import { speeds, usePlayback } from '../hooks/usePlayback'
import { SequenceDiagram } from './SequenceDiagram'
import { PacketInspector } from './PacketInspector'
import { DnsTopology } from './DnsTopology'
import { Topology } from '../Topology'
import { PacketRecords } from './PacketRecords'
import { LessonSearch } from './LessonSearch'

export default function LearningWorkspace() {
  const [course, setCourse] = useState(courses[0])
  const {events, lesson, scene, spec, stages} = course
  const last = events.length - 1
  const { cursor, playing, speed, progress, complete, playStage, seek, toggle, changeSpeed, pause } = usePlayback(events)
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
  const orderLesson = course.name === 'Webhook' || course.name === 'WhatsApp'
  const tracked = events.slice(0, Math.max(0, statusCursor + 1)).reverse().find(event => event.messageState)?.messageState
  const trackedEvent = events.slice(0, Math.max(0, statusCursor + 1)).find(event => event.messageState)
  const gatewayId = events.slice(0, Math.max(0, statusCursor + 1))
    .find(event => /SUBMIT_RESP$/.test(event.name))?.fields?.find(([key]) => ['Msg_Id', 'MsgID'].includes(key))?.[1]
  const status = events.slice(0, Math.max(0, statusCursor + 1)).reverse().find(event => event.status)?.status ?? (cursor < 0 ? '准备就绪' : '准备中')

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
  function startStage(target: typeof course, first: number) {
    const list = target.events
    const next = list.findIndex(event => event.stage > list[first].stage)
    playStage(first, next < 0 ? list.length - 1 : next - 1)
  }

  function selectCourse(next: typeof course, index = -1, isStage = false) {
    setCategory(value => value === '全部' ? value : next.category)
    setCourse(next)
    setCourseOpen(true)
    if (isStage) startStage(next, index)
    else seek(index, next.events.length - 1)
  }
  function openEvent(index: number) { pause(); setInspect(index) }
  function selectCategory(nextCategory: string) {
    setCategory(nextCategory)
    if (nextCategory === '全部' || course.category === nextCategory) return
    const first = courses.find(item => item.category === nextCategory)
    if (first) selectCourse(first)
    else { pause(); seek(-1) }
  }

  return <>
    <header className="global-header">
      <div className="brand"><span className="brand-mark"><img src="/reference/protocol-explorer/logo.svg" alt="" width="40" height="40"/></span><div><h1>CPaaS <em>EXPLORER</em></h1><span>通信协议实验室 · 让每一次传递可见</span></div></div>
      <div className="osi-indicator"><div>OSI LAYER <strong>APPLICATION</strong></div><div className="osi-levels">{[1, 2, 3, 4, 5, 6, 7].map(level => <span key={level} className={level === 7 ? 'active' : ''} title={`第 ${level} 层${level === 7 ? ' · 应用层' : ''}`}>{level}</span>)}</div></div>
      <div className="header-actions">
        <LessonSearch onSelect={selectCourse}/>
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
        <div className="course-categories" role="group" aria-label="课程分类">{['全部', '协议', '产品'].map(label => <button key={label} aria-pressed={category === label} onClick={() => selectCategory(label)}>{label}<span>{label === '全部' ? courses.length : courses.filter(item => item.category === label).length}</span></button>)}</div>
        {courses.filter(item => category === '全部' || item.category === category).map(item => <div key={item.name} className="course-entry">
        <button className={`lesson ${course === item ? (cursor < 0 ? 'overview' : 'in-progress') : 'inactive'}`} aria-expanded={course === item && courseOpen} onClick={() => course === item && courseOpen ? setCourseOpen(false) : selectCourse(item)}><i className="lesson-dot"/><span><strong>{item.name}</strong><small>{item.lesson.title} · {item.scene.title}</small></span><ChevronDown size={18} className={course === item && courseOpen ? '' : 'collapsed'}/></button>
        {course === item && courseOpen && <nav aria-label="学习阶段">{stages.map((item, index) => {
          const done = !!current && (current.stage > index || (current.stage === index && events[cursor + 1]?.stage !== index && progress === 1))
          const selected = current?.stage === index && !done
          return <button key={item.label} className={`stage ${done ? 'completed' : ''} ${selected ? 'selected' : ''} ${playing ? 'is-playing' : ''}`} aria-current={selected ? 'step' : undefined} onClick={() => startStage(course, events.findIndex(event => event.stage === index))}>
            <span className="step" aria-label={done ? '已完成' : selected ? '进行中' : '未开始'}>{done ? <Check size={13} strokeWidth={3}/> : index + 1}</span><span><strong>{item.title}</strong><small>{item.label}</small></span>
          </button>
        })}</nav>}</div>)}
        {category === '产品' && courses.every(item => item.category !== '产品') && <p className="course-empty">产品课程将在后续添加。</p>}
        <div className="course-note"><span>当前学习路径</span><strong>{course.path}</strong><p>{course.note}</p><button onClick={() => seek(-1)}><ArrowLeft size={13}/> 返回课程总览</button></div>
        <a className="spec-link" href={spec} target="_blank" rel="noreferrer"><BookOpen size={14}/> {course.reference} ↗</a>
      </aside>
      <section className="panel diagram" aria-label="协议交互图">
        <div className="tabs" aria-label="图表视图"><button aria-pressed={view === 'topology'} onClick={() => setView('topology')}><Layers size={14}/>拓扑图</button><button aria-pressed={view === 'sequence'} onClick={() => setView('sequence')}><ListTree size={14}/>时序图</button></div>
        <span className="diagram-status" aria-live="polite"><i/>{status}</span>
        {view === 'topology' ? <div className="canvas">{course.name === "DNS" ? <DnsTopology cursor={cursor} progress={progress}/> : <Topology scene={scene} cursor={cursor} progress={progress}/>}</div> : <SequenceDiagram actors={roles} events={events} cursor={cursor} onInspect={openEvent}/>}
      </section>
      <aside key={course.name + current?.stage} className="panel details">
        <div className="sidebar-heading"><h2>{stage ? '阶段详情' : '协议概览'}</h2>{stage && <button className="overview-link" onClick={() => seek(-1)}><ArrowLeft size={11}/> 总览</button>}</div>
        <div className="details-body">
          {tracked && !orderLesson && <div className="order-track"><strong>{trackedEvent?.name.replace(/_SUBMIT_RESP$/, '') || course.name} · {tracked}</strong><small>{gatewayId ? '网关消息 ID · ' + gatewayId : '消息状态随交互更新'}</small></div>}
          {tracked && orderLesson && <div className="order-track"><strong>订单 #9527 · {tracked}</strong><small>MSG10001 ↔ wamid.ABC123</small></div>}
          {stage ? <><span className="eyebrow">阶段 {current.stage + 1} / {stages.length}</span><h3>{stage.title}</h3><p className="detail-subtitle">{stage.label}</p>{stage.text.split('\n').map(line => <p key={line}>{line}</p>)}</> : <><div className="protocol-title"><h3>{course.name}</h3><span className="active-tag"><i/>当前课程</span></div><p className="detail-subtitle">{course.subtitle}</p><p>{lesson.overview}</p>
            {'mapping' in course && <section className="cmpp-map">
              <h4>CPaaS 如何封装短信？</h4>
              <p>企业提交 HTTPS 请求。平台取出 JSON 字段，补上通道配置，按 CMPP 2.0 的二进制格式发给移动网关。</p>
              <div className="cmpp-pair"><b>数据来源</b><b>CMPP_SUBMIT</b></div>
              {course.mapping.map(([source,field,value]) => <div className="cmpp-pair" key={field}>
                <span>{source}</span><code>{field}</code><small>{value}</small>
              </div>)}
              <p>12 字节消息头依次记录总长度、命令 ID 和序列号。上面的字段放在消息体中，正文使用 UCS2 编码。</p>
              <button className="inspect-link" onClick={() => openEvent(events.findIndex(e => e.name === 'CMPP_SUBMIT'))}>查看提交报文 <ArrowRight size={13}/></button>
            </section>}
          </>}
          {current ? <div className="event-detail"><span className="eyebrow">交互 {cursor + 1} / {events.length}</span><h4>{current.title}</h4><p>{current.summary}</p><dl className="facts"><div><dt>发送方</dt><dd>{roles[current.from].name}</dd></div><div><dt>接收方</dt><dd>{roles[current.to].name}</dd></div><div><dt>协议</dt><dd>{current.layer}</dd></div></dl><button className="inspect-link" onClick={() => openEvent(cursor)}>查看报文详情 <ArrowRight size={13}/></button></div> : <><dl className="facts">{lesson.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl><div className="assumptions"><span className="eyebrow">示例范围</span><p>{lesson.assumptions}</p></div></>}
          {stage?.glossary && <details className="glossary"><summary>术语和技术细节</summary><dl>{stage.glossary.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl></details>}
        </div>
      </aside>
      <PacketRecords course={course} cursor={cursor} progress={progress} playing={playing} complete={complete} speed={speed} speeds={speeds} onSpeed={changeSpeed} onSeek={seek} onToggle={toggle} onInspect={openEvent}/>
    </main>
    <PacketInspector actors={roles} events={events} index={inspect} limit={cursor < 0 ? last : cursor} onChange={setInspect}/>
  </>
}
