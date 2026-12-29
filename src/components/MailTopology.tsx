import { useEffect, useRef } from 'react'
import type { MailPlayer, PlayerHost } from '../engine/usePlayback'

type FrameWindow = Window & {
  attachPlayer:(notify:(index:number,progress:number,playing:boolean)=>void)=>MailPlayer
}

export function MailTopology({id,host,dark,visible}:{
  id:string; host:PlayerHost; dark:boolean; visible:boolean
}){
  const frame=useRef<HTMLIFrameElement>(null)
  const player=useRef<MailPlayer|null>(null)
  useEffect(()=>{player.current?.theme(dark)},[dark])
  useEffect(()=>()=>{host.detach()},[host])
  function connect(){
    const win=frame.current?.contentWindow as FrameWindow
    player.current=win.attachPlayer(host.notify)
    player.current.theme(dark)
    host.attach(player.current)
  }
  return <iframe ref={frame} title={id.toUpperCase()+' 原版网络动画'} tabIndex={-1}
    src={id==='sip' ? '/reference/mail/sip.html' : '/reference/mail/index.html#'+id} onLoad={connect}
    style={{position:'absolute',inset:0,width:'100%',height:'100%',border:0,pointerEvents:'none',visibility:visible?'visible':'hidden'}}/>
}
