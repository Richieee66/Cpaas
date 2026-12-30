import { memo, type ComponentProps } from 'react'
import { Keyboard, Maximize, Moon, PanelLeft, PanelsTopLeft, Sun } from 'lucide-react'
import { LessonSearch } from './LessonSearch'

const shortcuts = [
  ['空格', '播放 / 暂停'], ['← / →', '上一步 / 下一步'], ['V', '切换图表'],
  ['L', '课程列表'], ['D', '专注视图'], ['F', '全屏'], ['Esc', '返回总览'],
]

type HeaderProps = {
  selectCourse: ComponentProps<typeof LessonSearch>['onSelect']
  sidebarHidden: boolean
  setSidebarHidden: (hidden: boolean) => void
  diagramOnly: boolean
  setDiagramOnly: (only: boolean) => void
  showShortcuts: boolean
  setShowShortcuts: (show: boolean) => void
  dark: boolean
  changeTheme: (dark: boolean) => void
  toggleFullscreen: () => void
  fullscreenError: string
  setFullscreenError: (message: string) => void
}

export const WorkspaceHeader = memo(function WorkspaceHeader({
  selectCourse, sidebarHidden, setSidebarHidden, diagramOnly, setDiagramOnly,
  showShortcuts, setShowShortcuts, dark, changeTheme, toggleFullscreen,
  fullscreenError, setFullscreenError,
}: HeaderProps) {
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
        <div className="theme-tools" role="group" aria-label="主题">
          <button className="icon-button" onClick={() => changeTheme(false)} aria-pressed={!dark} aria-label="浅色主题"><Sun size={16}/></button>
          <button className="icon-button" onClick={() => changeTheme(true)} aria-pressed={dark} aria-label="深色主题"><Moon size={16}/></button>
        </div>
      </div>
    </header>
    {showShortcuts && <div className="shortcuts" role="region" aria-label="播放快捷键">
      <strong>键盘快捷键</strong>
      {shortcuts.map(([key, text]) => <span key={key}><kbd>{key}</kbd>{text}</span>)}
    </div>}
    {fullscreenError && <div className="fullscreen-message" role="status" onClick={() => setFullscreenError('')}>{fullscreenError}</div>}
  </>
})
