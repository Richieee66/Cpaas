import { memo } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Course } from '../lessons'

type StageDetailsProps = {
  course: Course
  cursor: number
  complete: boolean
  tracked?: string
  trackingDetail?: string
  onOverview: () => void
  onInspect: (index: number) => void
}

export const StageDetails = memo(function StageDetails({
  course, cursor, complete, tracked, trackingDetail, onOverview, onInspect,
}: StageDetailsProps) {
  const { events, lesson, scene, stages, order } = course
  const roles = scene.actors
  const current = events[cursor]
  const stage = complete && 'outro' in course ? course.outro : current && stages[current.stage]

  return <aside className="panel details">
    <div className="sidebar-heading">
      <h2>{stage ? '阶段详情' : '协议概览'}</h2>
      {stage && <button className="overview-link" onClick={onOverview}><ArrowLeft size={11}/> 总览</button>}
    </div>
    <div className="details-body">
      {tracked && <div className="order-track">
        <strong>{order?.title ?? course.name} · {tracked}</strong>
        <small>{trackingDetail ?? order?.ids ?? '消息状态随交互更新'}</small>
      </div>}
      {stage ? <>
        <span className="eyebrow">阶段 {current.stage + 1} / {stages.length}</span>
        <h3>{stage.title}</h3>
        <p className="detail-subtitle">{stage.label}</p>
        {stage.text.split('\n').map(line => <p key={line}>{line}</p>)}
        {stage.facts && <dl className="facts">
          {stage.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        </dl>}
      </> : <>
        <div className="protocol-title">
          <h3>{course.name}</h3>
          <span className="active-tag"><i/>当前课程</span>
        </div>
        <p className="detail-subtitle">{course.subtitle}</p>
        <p>{lesson.overview}</p>
        {'mapping' in course && <section className="cmpp-map">
          <h4>CPaaS 如何封装短信？</h4>
          <p>企业提交 HTTPS 请求。平台取出 JSON 字段，补上通道配置，按 CMPP 2.0 的二进制格式发给移动网关。</p>
          <div className="cmpp-pair"><b>数据来源</b><b>CMPP_SUBMIT</b></div>
          {course.mapping.map(([source, field, value]) => <div className="cmpp-pair" key={field}>
            <span>{source}</span><code>{field}</code><small>{value}</small>
          </div>)}
          <p>12 字节消息头依次记录总长度、命令 ID 和序列号。上面的字段放在消息体中，正文使用 UCS2 编码。</p>
          <button className="inspect-link" onClick={() => onInspect(events.findIndex(event => event.name === 'CMPP_SUBMIT'))}>
            查看提交报文 <ArrowRight size={13}/>
          </button>
        </section>}
      </>}
      {current ? <div className="event-detail">
        <span className="eyebrow">交互 {cursor + 1} / {events.length}</span>
        <h4>{current.title}</h4>
        <p>{current.summary}</p>
        <dl className="facts">
          <div><dt>发送方</dt><dd>{roles[current.from].name}</dd></div>
          <div><dt>接收方</dt><dd>{roles[current.to].name}</dd></div>
          <div><dt>协议</dt><dd>{current.protocol ?? current.layer}</dd></div>
        </dl>
        <button className="inspect-link" onClick={() => onInspect(cursor)}>
          查看报文详情 <ArrowRight size={13}/>
        </button>
      </div> : <>
        <dl className="facts">
          {lesson.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        </dl>
        <div className="assumptions"><span className="eyebrow">示例范围</span><p>{lesson.assumptions}</p></div>
      </>}
      {stage?.glossary && <details className="glossary">
        <summary>术语和技术细节</summary>
        <dl>{stage.glossary.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
      </details>}
    </div>
  </aside>
})
