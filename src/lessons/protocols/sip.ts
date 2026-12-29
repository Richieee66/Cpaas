import type { Actor, Interaction, Stage } from '../../engine/types'
import data from './sip-data.json'

export const spec='https://www.rfc-editor.org/rfc/rfc3261'
const nodes=['client','relay','peer']
export const actors:Actor[]=[
  ['Alice','192.168.1.10'],['SIP 服务器','203.0.113.50'],['Bob','192.168.0.23'],
].map(([name,id],index)=>({name,id,description:name,kind:index===1?'gateway':'application',x:0,y:0}))

const explanations=[
  'Alice 登记当前联系地址','服务器要求身份验证','Alice 携带摘要再次登记','登记成功，有效期一小时',
  'Alice 邀请 Bob 通话并提供媒体参数','服务器正在处理呼叫','服务器向 Bob 转发邀请',
  'Bob 的设备开始响铃','服务器向 Alice 转达响铃状态',
  'Bob 接听并返回媒体参数','服务器将应答转给 Alice','Alice 确认接听应答','服务器向 Bob 转发确认',
  'Alice 发送 20 毫秒语音','服务器把 Alice 的语音转给 Bob','Bob 发送 20 毫秒语音','服务器把 Bob 的语音转给 Alice',
  'Bob 请求结束通话','服务器向 Alice 转发挂断请求','Alice 确认结束通话','服务器向 Bob 转发确认',
]
if(data.packets.length!==explanations.length) throw Error('SIP 报文与说明数量不一致')
export const events:Interaction[]=data.packets.map((packet,i)=>{
  const {stage,layer,protocol,name,time,ports,detail,size}=packet
  const title=explanations[i]
  return {stage,layer,protocol,name,time,title,summary:title,status:title,
    from:nodes.indexOf(packet.from),to:nodes.indexOf(packet.to),
    packetKind:layer==='RTP'?'message':layer==='SIP响应'?'response':'request',
    fields:[['时间',time,'模拟时刻'],['UDP 端口',ports,'源端口 → 目的端口'],['大小',size,'示例报文长度'],['报文',detail,title]]}
})
function stage(s:typeof data.outro):Stage {
  return {...s,facts:s.facts.map(([k,v])=>[k,v])}
}
export const stages=data.stages.map(stage)
export const outro=stage(data.outro)
export const scene={title:data.title,actors,events}
export const lesson={title:data.title,protocols:'SIP / SDP / RTP',overview:data.overview,facts:data.facts,
  assumptions:'示例通过 UDP 传输，SIP 服务器同时中继双方的 RTP 语音。',
  layers:Array.from(new Set(events.map(e=>e.layer)),id=>({id}))}
