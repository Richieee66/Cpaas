import { Topology } from './Topology'
import { lazy, Suspense, useCallback, useEffect, useEffectEvent, useLayoutEffect, useState } from 'react'
import { Layers, ListTree } from 'lucide-react'
import { courses } from '../lessons'
import { timeline } from '../engine/animation'
import { speeds, usePlayback } from '../engine/usePlayback'
import { SequenceDiagram } from './SequenceDiagram'
import { PacketInspector } from './PacketInspector'
import { PacketRecords } from './PacketRecords'
import { WorkspaceHeader } from './WorkspaceHeader'
import { CourseSidebar } from './CourseSidebar'
import { StageDetails } from './StageDetails'

const ReferenceScene = lazy(() => import('./ReferenceScene'))

export default function LearningWorkspace() {
  const [selection, setSelection] = useState({ course: courses[0], index: -1, isStage: false })
  const { course } = selection
  const {events, scene, diagram} = course
  const last = events.length - 1
  const { player, cursor, playing, speed, progress, complete, changeSpeed, transition } = usePlayback(course)
  const { seek, toggle, pause } = player
  useLayoutEffect(() => {
    if (selection.isStage) player.playStage(selection.index)
    else seek(selection.index)
  }, [selection, player, seek])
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
  const roles = scene.actors
  const statusCursor = progress < timeline.arrival[0] ? cursor - 1 : cursor
  const arrived = events.slice(0, statusCursor + 1).reverse()
  const tracked = arrived.find(event => event.messageState)?.messageState
  const trackingDetail = arrived.find(event => event.trackingDetail)?.trackingDetail
  const status = arrived.find(event => event.status)?.status ?? (cursor < 0 ? '准备就绪' : '准备中')

  useEffect(() => { setDark(localStorage.getItem('theme') === 'dark') }, [])
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  const changeTheme = useCallback((value: boolean) => {
    setDark(value)
    localStorage.setItem("theme", value ? "dark" : "light")
  }, [])
  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFullscreenError('')
    } catch { setFullscreenError('浏览器未允许全屏，请使用 F11。') }
  }, [])
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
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
  })
  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const selectCourse = useCallback((next: typeof course, index = -1, isStage = false) => {
    setCategory(value => value === '全部' ? value : next.category)
    setSelection({ course: next, index, isStage })
    setCourseOpen(true)
  }, [])
  const openEvent = useCallback((index: number) => {
    pause()
    setInspect(index)
  }, [pause])
  const onOverview = useCallback(() => seek(-1), [seek])
  const selectCategory = useCallback((nextCategory: string) => {
    setCategory(nextCategory)
    if (nextCategory === '全部' || course.category === nextCategory) return
    const first = courses.find(item => item.category === nextCategory)
    if (first) selectCourse(first)
    else { pause(); seek(-1) }
  }, [course.category, selectCourse, pause, seek])

  return <>
    <WorkspaceHeader
      selectCourse={selectCourse} sidebarHidden={sidebarHidden} setSidebarHidden={setSidebarHidden}
      diagramOnly={diagramOnly} setDiagramOnly={setDiagramOnly} dark={dark} changeTheme={changeTheme}
      showShortcuts={showShortcuts} setShowShortcuts={setShowShortcuts} toggleFullscreen={toggleFullscreen}
      fullscreenError={fullscreenError} setFullscreenError={setFullscreenError}
    />
    <main className={`workspace ${diagramOnly ? 'diagram-only' : ''} ${sidebarHidden ? 'sidebar-hidden' : ''}`}>
      <CourseSidebar
        course={course} category={category} courseOpen={courseOpen} setCourseOpen={setCourseOpen}
        cursor={cursor} playing={playing} packetComplete={progress === 1} selectCategory={selectCategory}
        selectCourse={selectCourse} startStage={player.playStage} onOverview={onOverview}
      />
      <section className="panel diagram" aria-label="协议交互图">
        <div className="tabs" aria-label="图表视图"><button aria-pressed={view === 'topology'} onClick={() => setView('topology')}><Layers size={14}/>拓扑图</button><button aria-pressed={view === 'sequence'} onClick={() => setView('sequence')}><ListTree size={14}/>时序图</button></div>
        <span className="diagram-status" aria-live="polite"><i/>{status}</span>
        {diagram !== 'scene' && <Suspense fallback={null}>
          <ReferenceScene key={diagram} id={diagram} player={player} dark={dark} visible={view==='topology'}/>
        </Suspense>}
        {view === 'topology' ? diagram === 'scene' && <div className="canvas"><Topology transition={transition} scene={scene} cursor={cursor} progress={progress}/></div> : <SequenceDiagram actors={roles} events={events} cursor={cursor} onInspect={openEvent}/>}
      </section>
      <StageDetails
        key={course.name + current?.stage} course={course} cursor={cursor} complete={complete}
        tracked={tracked} trackingDetail={trackingDetail} onOverview={onOverview} onInspect={openEvent}
      />
      <PacketRecords course={course} cursor={cursor} progress={progress} playing={playing} complete={complete} speed={speed} speeds={speeds} onSpeed={changeSpeed} onSeek={seek} onToggle={toggle} onInspect={openEvent}/>
    </main>
    <PacketInspector actors={roles} events={events} index={inspect} limit={cursor < 0 ? last : cursor} onChange={setInspect}/>
  </>
}
