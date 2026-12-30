import * as rcs from './products/rcs'
import * as sip from './protocols/sip'
import * as email from './products/email'
﻿import * as cmpp from './protocols/cmpp'
import * as smtp from './protocols/smtp'
import * as imap from './protocols/imap'
import * as dns from './protocols/dns'
import * as domesticSms from './products/domesticSms'
import * as internationalSms from './products/internationalSms'
import * as smpp from './protocols/smpp'
import * as sgip from './protocols/sgip'
import * as smgp from './protocols/smgp'
import * as webhook from './protocols/webhook'
import * as whatsapp from './products/whatsapp'

const order = { title:'订单 #9527', ids:'MSG10001 ↔ wamid.ABC123' }

export const courses = [
  { ...smpp, name:'SMPP', category:'协议', subtitle:'Short Message Peer-to-Peer', path:'中国企业 → 英国收信手机', note:'HTTPS 接入、SMPP 直连、运营商投递和最终送达回执。', reference:'SMPP v3.4 规范' },
  { ...dns, legend:'这里不请求 DNSSEC', hideSceneTitle:true, name:'DNS', category:'协议', subtitle:'域名系统', path:'客户端 → 递归解析器 → 根域 → .com → 权威服务器', note:'跟踪 www.example.com 的 A 记录查询，观察两次引荐、权威应答与缓存。', reference:'RFC 1034 · 域名系统' },
  { ...smtp, diagram:'smtp' as const, hideSceneTitle:true, name:'SMTP', category:'协议', subtitle:'简单邮件传输协议', path:'客户端 → 发件服务器 → 收件服务器', note:'从客户端提交到 DNS 查询和跨服务器投递。', reference:'RFC 5321 · SMTP' },
  { ...imap, diagram:'imap' as const, hideSceneTitle:true, name:'IMAP', category:'协议', subtitle:'互联网消息访问协议', path:'客户端 ↔ 邮箱服务器', note:'打开收件箱、同步已读标记并接收新邮件通知。', reference:'RFC 9051 · IMAP' },
  { ...sip, diagram:'sip' as const, hideSceneTitle:true, name:'SIP', category:'协议', subtitle:'网络电话', path:'Alice ↔ SIP 服务器 ↔ Bob', note:'跟随一次网络电话，观察 SIP 如何建立和结束会话，RTP 如何传送语音。', reference:'RFC 3261 · SIP' },
  { ...webhook, order, name:'Webhook', category:'协议', subtitle:'基于 HTTP 的事件通知', path:'企业 ↔ CPaaS ↔ Meta ↔ 买家', note:'追踪订单 #9527 的发货通知、已读回执和买家回复。', reference:'Meta Webhook 文档' },
  { ...cmpp, order:{title:'SMS-0001',ids:'消息状态随交互更新'}, name:'CMPP', category:'协议', subtitle:'中国移动点对点协议 · 2.0', path:'云速物流 ↔ 中国移动 ↔ 用户', note:'跟踪取件码 8526 的送达报告和用户回复，观察同一条连接如何收发短信。', reference:'CMPP 2.0 规范' },
  { ...sgip, name:'SGIP', category:'协议', subtitle:'中国联通短信网关协议 · 1.2', path:'企业应用 ↔ 中国联通 SGIP 网关 ↔ 用户', note:'查看 BIND、SUBMIT、REPORT、DELIVER 与解绑流程。', reference:'SGIP 1.2 协议参考（第三方镜像）' },
  { ...smgp, name:'SMGP', category:'协议', subtitle:'中国电信短信网关协议 · 3.0', path:'企业应用 ↔ 中国电信 SMGP 网关 ↔ 用户', note:'查看 LOGIN、SUBMIT、DELIVER 报告区分、心跳与退出流程。', reference:'SMGP 3.0 协议参考' },
  { ...domesticSms, name:'国内短信', category:'产品', subtitle:'从开通报备到送达回执', path:'企业系统 → 短信平台 → 中国运营商 → 用户手机', note:'从企业认证、签名和模板准备，跟随一条短信经过校验、风控、路由、投递和状态回传。', reference:'短信接入与模板说明' },
  { ...internationalSms, name:'国际短信', category:'产品', subtitle:'自主注册 Sender · 本地通道', path:'企业系统 → CPaaS → 本地通道供应商 → 当地运营商 → 用户手机', note:'跟随一条英国验证码短信，从企业认证、Sender 报备走到手机收信和送达回执。', reference:'SMPP v3.4 规范' },
  { ...whatsapp, order, name:'WhatsApp', category:'产品', subtitle:'从企业授权到订单送达', path:'企业系统 → CPaaS（BSP）→ Meta → WhatsApp App', note:'跟随订单 #9527，查看企业如何注册 Sender、审核模板并向英国买家发送发货通知。', reference:'Meta 嵌入式注册文档' },
  { ...rcs, name:'RCS', category:'产品', subtitle:'富媒体消息', path:'企业 → CPaaS → RBM → 互通网关 → 5GMC → 终端', note:'跟踪订单卡片的能力查询、路由、投递和交互回执。', reference:'Google RCS for Business' },
  { ...email, name:'Email', category:'产品', subtitle:'邮件发送', order:{title:'MAIL-10001',ids:'订单 #9527'}, path:'企业 → CPaaS → Amazon SES → 收件服务器 → 用户邮箱', note:'通过 DKIM 验证发信域名，跟踪邮件投递和状态回调。', reference:'Amazon SES · DKIM' },
].map(course=>{
  const used = new Set(course.events.map(event => event.layer))
  const layers = course.lesson.layers.filter(({id}) => used.delete(id))
  return {
    diagram:'scene' as const, legend:'', hideSceneTitle:false, order:null as typeof order | null,
    ...course,
    lesson:{...course.lesson, layers:[...layers, ...Array.from(used, id => ({id}))]},
  }
})
export type Course = typeof courses[number]
