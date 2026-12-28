import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { Actor } from '../engine/types'
import type { Interaction } from '../engine/types'

interface Props {
  actors: readonly Actor[]
  events: readonly Interaction[]
  index: number | null
  limit: number
  onChange: (index: number | null) => void
}

export function PacketInspector({ actors, events, index, limit, onChange }: Props) {
  const modal = useRef<HTMLDialogElement>(null)
  const packet = index === null ? undefined : events[index]
  useEffect(() => {
    if (index !== null && !modal.current?.open) modal.current?.showModal()
    if (index === null && modal.current?.open) modal.current.close()
  }, [index])

  return <dialog ref={modal} onClose={() => onChange(null)} aria-labelledby="inspect-title">
    {packet && <>
      <div className="dialog-header"><div><span className="tag">{packet.protocol ?? packet.layer} · {actors[packet.from].id} → {actors[packet.to].id}</span><h2 id="inspect-title">{packet.name}</h2></div><button className="icon-button" onClick={() => onChange(null)} aria-label="关闭详情"><X size={20}/></button></div>
      <p>{packet.summary}</p>
      {packet.json && <details><summary>查看 JSON 报文（节选）</summary><pre className="payload-json">{packet.json}</pre></details>}
      {packet.fields && packet.fields.length > 0 && <dl className="packet-fields">
        {packet.fields.map(([name, value, meaning]) => <div key={name}><dt>{name}</dt><dd>{value}<small>{meaning}</small></dd></div>)}
      </dl>}
      <div className="dialog-nav">
        <button disabled={index === 0} onClick={() => onChange((index ?? 0) - 1)}>上一条</button>
        <button disabled={(index ?? 0) >= limit} onClick={() => onChange((index ?? 0) + 1)}>下一条</button>
      </div>
    </>}
  </dialog>
}
