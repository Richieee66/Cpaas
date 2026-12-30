import { ArrowUpRight, Search, X } from 'lucide-react'
import { memo, useMemo, useEffect, useRef, useState } from 'react'
import { courses, type Course } from '../lessons'

const items = courses.flatMap(course => {
  const {lesson, stages, events} = course
  return [
  { label: course.name + ' · 课程总览', detail: `${lesson.protocols} · ${lesson.title}`, cursor: -1, group: '课程' },
  ...stages.map((stage, index) => ({
    label: stage.title, detail: stage.label, cursor: events.findIndex(event => event.stage === index), group: '阶段',
  })),
  ...events.map((event, cursor) => ({
    label: event.title, detail: event.name, cursor, group: event.layer,
  })),
  ].map(item => ({...item, course, searchText: [course.name,item.label,item.detail,item.group].join(" ").toLowerCase()}))
})

export const LessonSearch = memo(function LessonSearch({ onSelect }: { onSelect: (course: Course, cursor: number, isStage: boolean) => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const [opened, setOpened] = useState(false)
  const matches = useMemo(() => {
    if (!opened) return []
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return terms.length ? items.filter(item => terms.every(term => item.searchText.includes(term))) : items
  }, [opened, query])

  function open() {
    if (modal.current?.open || document.querySelector('dialog[open]')) return
    setOpened(true)
    modal.current?.showModal()
    setSelected(0)
    input.current?.focus()
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  function choose({course, cursor, group}: typeof items[number]) {
    modal.current?.close()
    onSelect(course, cursor, group === '阶段')
  }

  return <>
    <button className="search-trigger" aria-label="搜索课程与报文" onClick={open}><Search size={16}/><span>搜索课程与报文</span><kbd>Ctrl K</kbd></button>
    <dialog ref={modal} className="lesson-search" onClose={() => { setOpened(false); setQuery('') }} aria-label="搜索课程与报文">
      <div className="search-field">
        <Search size={18} aria-hidden="true"/>
        <input ref={input} type="search" aria-label="搜索课程、阶段或报文" placeholder="搜索课程、阶段或报文" value={query} onChange={event => { setQuery(event.target.value); setSelected(0) }}
          onKeyDown={event => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              const next = Math.max(0, Math.min(matches.length - 1, selected + (event.key === 'ArrowDown' ? 1 : -1)))
              setSelected(next)
              modal.current?.querySelectorAll('.search-results button')[next]?.scrollIntoView({ block: 'nearest' })
            }
            if (event.key === 'Enter' && matches[selected]) {
              event.preventDefault()
              choose(matches[selected])
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              modal.current?.close()
            }
          }}/>
        <button className="icon-button" onClick={() => modal.current?.close()} aria-label="关闭搜索"><X size={18}/></button>
      </div>
      {matches.length ? <ul className="search-results" aria-label="搜索结果">
        {matches.map((item, index) => <li key={`${item.course.name}-${item.group}-${item.cursor}`}><button className={index === selected ? 'search-selected' : ''} onFocus={() => setSelected(index)} onClick={() => choose(item)}>
          <span><strong>{item.label}</strong><small>{item.detail}</small></span><span className="search-kind">{item.group}<ArrowUpRight size={14}/></span>
        </button></li>)}
      </ul> : <p className="search-empty">没有匹配的课程、阶段或报文。</p>}
    </dialog>
  </>
})
