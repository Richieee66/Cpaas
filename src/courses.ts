import * as cmpp from './cmpp'
import * as smpp from './smpp'
import * as webhook from './webhook'

export const courses = [
  { ...smpp, name:'SMPP', subtitle:'Short Message Peer-to-Peer', path:'中国企业 → 英国收信手机', note:'HTTPS 接入、SMPP 直连、运营商投递和最终送达回执。', reference:'SMPP v3.4 规范' },
  { ...webhook, name:'Webhook', subtitle:'基于 HTTP 的事件通知', path:'企业 ↔ CPaaS ↔ Meta ↔ 买家', note:'追踪订单 #9527 的发货通知、已读回执和买家回复。', reference:'Meta Webhook 文档' },
  { ...cmpp, name:'CMPP', subtitle:'中国移动点对点协议 · 2.0', path:'云速物流 ↔ 中国移动 ↔ 用户', note:'跟踪取件码 8526 的送达报告和用户回复，观察同一条连接如何收发短信。', reference:'CMPP 2.0 规范' },
]
export type Course = typeof courses[number]
