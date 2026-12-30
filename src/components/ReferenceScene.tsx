import { useLayoutEffect, useRef } from 'react'
import * as mail from '../reference/mail'
import * as sip from '../reference/sip'
import locale from '../reference/zh'
import styles from '../reference/network.css?raw'
import '../reference/fonts.css'
import type { Player } from '../engine/player'
import { referenceTrack, type Script, type Renderer } from '../engine/referenceTrack'

mail.chinese(locale)

type Props = { id: 'smtp' | 'imap' | 'sip'; player: Player; dark: boolean; visible: boolean }

export default function ReferenceScene({ id, player, dark, visible }: Props) {
  const host = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = host.current!
    const root = node.shadowRoot ?? node.attachShadow({ mode: 'open' })
    const source = id === 'sip' ? sip : mail
    const lesson = id === 'sip' ? sip.lesson : mail[id]
    if (id !== 'sip') {
      const color = (key: string) => getComputedStyle(node).getPropertyValue('--protocol-' + key).trim()
      Object.assign(mail.palette, { green: color('TCP'), teal: color('TLS'), blue: color('DNS'),
        amber: color(lesson.name), violet: color(lesson.name) })
    }
    const style = document.createElement('style')
    style.textContent = styles
    const canvas = document.createElement('div')
    canvas.className = 'simulation'
    canvas.lang = 'zh-CN'
    canvas.innerHTML = source.network()
    root.replaceChildren(style, canvas)
    if (id !== 'sip') mail.localize(canvas)
    const svg: Renderer = source.renderer(canvas.querySelector('.network'))
    const detach = player.attach(referenceTrack(lesson as Script, svg))
    return () => {
      detach()
      svg.dispose()
      root.replaceChildren()
    }
  }, [id, player])

  return <div ref={host} data-theme={dark ? 'dark' : 'light'} data-id={id}
    role="img" aria-label={id.toUpperCase() + ' 网络动画'}
    style={{ position:'absolute', inset:0, pointerEvents:'none', visibility:visible ? 'visible' : 'hidden' }}/>
}
