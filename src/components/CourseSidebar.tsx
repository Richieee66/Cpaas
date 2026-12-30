import { memo } from 'react'
import { ArrowLeft, BookOpen, Check, ChevronDown } from 'lucide-react'
import { courses, type Course } from '../lessons'

type SidebarProps = {
  course: Course
  category: string
  courseOpen: boolean
  cursor: number
  playing: boolean
  packetComplete: boolean
  selectCategory: (category: string) => void
  selectCourse: (course: Course) => void
  setCourseOpen: (open: boolean) => void
  startStage: (first: number) => void
  onOverview: () => void
}

export const CourseSidebar = memo(function CourseSidebar({
  course, category, courseOpen, cursor, playing, packetComplete,
  selectCategory, selectCourse, setCourseOpen, startStage, onOverview,
}: SidebarProps) {
  const { events, stages, spec } = course
  const current = events[cursor]
  const stageFinished = packetComplete && events[cursor + 1]?.stage !== current?.stage
  const visible = courses.filter(item => category === '全部' || item.category === category)

  return <aside className="panel sidebar">
    <h2 className="sidebar-heading">通信协议课程</h2>
    <div className="course-categories" role="group" aria-label="课程分类">
      {['全部', '协议', '产品'].map(label =>
        <button key={label} aria-pressed={category === label} onClick={() => selectCategory(label)}>
          {label}<span>{label === '全部' ? courses.length : courses.filter(item => item.category === label).length}</span>
        </button>
      )}
    </div>
    {visible.map(item => {
      const active = course === item
      const expanded = active && courseOpen
      return <div key={item.name} className="course-entry">
        <button className={`lesson ${active ? (cursor < 0 ? 'overview' : 'in-progress') : 'inactive'}`}
          aria-expanded={expanded} onClick={() => expanded ? setCourseOpen(false) : selectCourse(item)}>
          <i className="lesson-dot"/>
          <span><strong>{item.name}</strong><small>{item.lesson.title}{!item.hideSceneTitle && ' · '+item.scene.title}</small></span>
          <ChevronDown size={18} className={expanded ? '' : 'collapsed'}/>
        </button>
        {expanded && <nav aria-label="学习阶段">{stages.map((stage, index) => {
          const done = !!current && (current.stage > index || (current.stage === index && stageFinished))
          const selected = current?.stage === index && !done
          return <button key={stage.label} className={`stage ${done ? 'completed' : ''} ${selected ? 'selected' : ''} ${playing ? 'is-playing' : ''}`}
            aria-current={selected ? 'step' : undefined}
            onClick={() => startStage(events.findIndex(event => event.stage === index))}>
            <span className="step" aria-label={done ? '已完成' : selected ? '进行中' : '未开始'}>{done ? <Check size={13} strokeWidth={3}/> : index + 1}</span>
            <span><strong>{stage.title}</strong><small>{stage.label}</small></span>
          </button>
        })}</nav>}
      </div>
    })}
    {category === '产品' && !visible.length && <p className="course-empty">产品课程将在后续添加。</p>}
    <div className="course-note">
      <span>当前学习路径</span><strong>{course.path}</strong><p>{course.note}</p>
      <button onClick={onOverview}><ArrowLeft size={13}/> 返回课程总览</button>
    </div>
    <a className="spec-link" href={spec} target="_blank" rel="noreferrer"><BookOpen size={14}/> {course.reference} ↗</a>
  </aside>
})
