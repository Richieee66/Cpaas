import * as cmpp from './cmpp'
import * as dns from './dns'
import * as domesticSms from './domesticSms'
import * as internationalSms from './internationalSms'
import * as smpp from './smpp'
import * as sgip from './sgip'
import * as smgp from './smgp'
import * as webhook from './webhook'
import * as whatsapp from './whatsapp'

export const courses = [
  { ...smpp, name:'SMPP', category:'协议', subtitle:'Short Message Peer-to-Peer', path:'中国企业 → 英国收信手机', note:'HTTPS 接入、SMPP 直连、运营商投递和最终送达回执。', reference:'SMPP v3.4 规范' },
  { ...dns, name:'DNS', category:'协议', subtitle:'Domain Name System', path:'客户端 → 递归解析器 → 根域 → .com → 权威服务器', note:'跟踪 www.example.com 的 A 记录查询，观察两次转介、权威应答与缓存。', reference:'RFC 1034 · 域名系统' },
  { ...webhook, name:'Webhook', category:'协议', subtitle:'基于 HTTP 的事件通知', path:'企业 ↔ CPaaS ↔ Meta ↔ 买家', note:'追踪订单 #9527 的发货通知、已读回执和买家回复。', reference:'Meta Webhook 文档' },
  { ...cmpp, name:'CMPP', category:'协议', subtitle:'中国移动点对点协议 · 2.0', path:'云速物流 ↔ 中国移动 ↔ 用户', note:'跟踪取件码 8526 的送达报告和用户回复，观察同一条连接如何收发短信。', reference:'CMPP 2.0 规范' },
  { ...sgip, name:'SGIP', category:'协议', subtitle:'中国联通短信网关协议 · 1.2', path:'企业应用 ↔ 中国联通 SGIP 网关 ↔ 用户', note:'查看 BIND、SUBMIT、REPORT、DELIVER 与解绑流程。', reference:'SGIP 1.2 协议参考（第三方镜像）' },
  { ...smgp, name:'SMGP', category:'协议', subtitle:'中国电信短信网关协议 · 3.0', path:'企业应用 ↔ 中国电信 SMGP 网关 ↔ 用户', note:'查看 LOGIN、SUBMIT、DELIVER 报告区分、心跳与退出流程。', reference:'SMGP 3.0 协议参考' },
  { ...domesticSms, name:'国内短信', category:'产品', subtitle:'从开通报备到送达回执', path:'企业系统 → 短信平台 → 中国运营商 → 用户手机', note:'从企业认证、签名和模板准备，跟随一条短信经过校验、风控、路由、投递和状态回传。', reference:'短信接入与模板说明' },
  { ...internationalSms, name:'国际短信', category:'产品', subtitle:'自主注册 Sender · 本地通道', path:'企业系统 → CPaaS → 本地通道供应商 → 当地运营商 → 用户手机', note:'跟随一条英国验证码短信，从企业认证、Sender 报备走到手机收信和送达回执。', reference:'SMPP v3.4 规范' },
  { ...whatsapp, name:'WhatsApp', category:'产品', subtitle:'从企业授权到订单送达', path:'企业系统 → CPaaS（BSP）→ Meta → WhatsApp App', note:'跟随订单 #9527，查看企业如何注册 Sender、审核模板并向英国买家发送发货通知。', reference:'Meta 嵌入式注册文档' },
]
export type Course = typeof courses[number]
