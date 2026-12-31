import type { ReactNode } from 'react'
import type { Stage } from '../engine/types'

type Terms = NonNullable<Stage['glossary']>

function TermList({ terms }: { terms: Terms }) {
  return <dl>{terms.map(([term, meaning]) =>
    <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>
  )}</dl>
}

export function Glossary({ terms, entities }: { terms: Terms; entities?: Terms }) {
  if (!terms.length && !entities?.length) return null
  return <details className={entities ? "glossary overview-glossary" : "glossary"}>
    <summary>术语和技术细节</summary>
    {entities && <>
      <h4>核心实体</h4>
      <TermList terms={entities}/>
      <h4>关键术语</h4>
    </>}
    <TermList terms={terms}/>
  </details>
}

export interface OverviewContent {
  englishName: string
  chineseName?: string
  overview: string
  facts: NonNullable<Stage['facts']>
  demo: string
  entities: Terms
  glossary: Terms
}

export function CourseOverview({ name, content, children }: { name: string; content: OverviewContent; children?: ReactNode }) {
  return <div className="details-body course-overview">
    <div className="protocol-title">
      <h3>{name}</h3>
      <span className="active-tag"><i/>当前课程</span>
    </div>
    <p className="overview-name">{content.englishName}</p>
    {content.chineseName && <p className="overview-cn">{content.chineseName}</p>}
    <p className="overview-intro">{content.overview}</p>
    <h4>基础信息</h4>
    <dl className="facts">
      {content.facts.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
    </dl>
    <h4>本次演示</h4>
    <p>{content.demo}</p>
    {children}
    <Glossary entities={content.entities} terms={content.glossary}/>
  </div>
}
