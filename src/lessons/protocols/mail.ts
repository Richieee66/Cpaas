import type { Actor, Interaction, Stage } from '../../engine/types'
import data from './mail-data.json'

const endpoints = {
  client:['192.168.1.10','客户端'],
  smtp:['203.0.113.25','smtp.example.com'],
  imap:['198.51.100.143','imap.example.org'],
  dns:['8.8.8.8','DNS 解析器'],
  mx:['198.51.100.25','mx.example.org'],
}
function stage(source:typeof data.smtp.outro):Stage {
  return {...source,facts:source.facts.map(([key,value])=>[key,value])}
}

export function mailCourse(id:keyof typeof data, explanations:[string,string][]) {
  const source=data[id]
  if(source.packets.length!==explanations.length) throw Error(id+' 报文与交互说明数量不一致')
  const nodes=id==='smtp'?['client','web','dns','mx']:['client','web']
  const actors:Actor[]=nodes.map(node=>{
    const [address,name]=endpoints[node==='web'?id:node as keyof typeof endpoints]
    return {id:address,name,description:name,kind:node==='client'?'application':'database',x:0,y:0}
  })
  const events:Interaction[]=source.packets.map((packet,index)=>{
    const [title,summary]=explanations[index]
    const {stage,protocol,name,time,detail,size,ports}=packet
    const layer=packet.layer.startsWith("SMTP")?"SMTP":packet.layer.startsWith("IMAP")?"IMAP":packet.layer
    const from=nodes.indexOf(packet.from),to=nodes.indexOf(packet.to)
    return {stage,from,to,layer,protocol,name,time,title,summary,status:title,
      packetKind:from>to?'response':'request',
      fields:[['时间',time,'相对本次演示开始的模拟时刻'],
        [protocol==='DNS'?'UDP 端口':'TCP 端口',ports,'源端口 → 目的端口'],
        ['大小',size,'示例报文长度'],['报文',detail,summary]]}
  })
  const lesson={title:source.title,protocols:id.toUpperCase(),overview:source.overview,facts:source.facts,
    assumptions:'演示数据来自 Protocol Explorer 增强版。加密报文展示解密后的内容，登录凭据已隐藏。',
    layers:Array.from(new Set(events.map(event=>event.layer)),id=>({id}))}
  return {actors,events,scene:{title:source.title,actors,events},lesson,stages:source.stages.map(stage),outro:stage(source.outro)}
}
