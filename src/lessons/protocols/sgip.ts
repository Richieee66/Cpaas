import type { Actor, SceneEvent, Interaction, Stage } from '../../engine/types'

export const spec = 'https://www.renrendoc.com/paper/95843027.html'
export const lesson = {
  entities: [
    ['SP · 服务提供方', '本例由 CPaaS 短信平台接收企业请求，向中国联通网关提交短信。'],
    ['SMG · 联通短信网关', '中国联通用它验证接入方，向短信中心转交短信，并把回执和用户回复送回平台。'],
    ['SMSC · 短信中心', '存储短信，安排向手机投递，并反馈投递结果。'],
  ] as const,
  glossary: [
    ['MT · 下行短信', '企业经平台向用户手机发送的取件通知。'],
    ['MO · 上行短信', '用户从手机回复的短信，经运营商送回企业。'],
    ['提交序列号', '网关在投递报告中引用原提交的序列号，平台据此找到对应短信。'],
  ] as const,
  title: '中国联通',
  protocols: 'SGIP 1.2 / TCP',
  englishName: 'Short Message Gateway Interface Protocol',
  chineseName: '中国联通短信网关协议',
  overview: '短信平台通过 SGIP 接入中国联通网关。网关分别用 REPORT 和 DELIVER 传递投递报告与用户上行短信。',
  demo: '跟随一条取件通知，观察 SGIP 1.2 如何绑定连接、提交短信、关联投递报告并转交用户回复。',
  facts: [['接入协议', 'SGIP 1.2 / TCP'], ['业务号码', '1069009527'], ['服务提供方', 'SP-9001']] as const,
  layers: ['TCP', 'SGIP', '投递'].map(id => ({ id })),
}
const actors: Actor[] = [
  { id: '企业应用', name: '企业系统', description: '提交取件通知并接收报告', kind: 'application', x: 80, y: 300 },
  { id: 'CPaaS', name: '短信平台', description: '维护连接并关联消息', kind: 'platform', x: 230, y: 150 },
  { id: 'SMG', name: '短信网关', description: '认证服务提供方并转发消息', kind: 'gateway', x: 390, y: 300 },
  { id: 'SMSC', name: '短信中心', description: '存储和转发短信', kind: 'database', x: 550, y: 150 },
  { id: '用户', name: '移动用户', description: '接收短信并回复', kind: 'user', x: 700, y: 300 },
]
export const stages: Stage[] = [
  { title: '建立连接', label: 'TCP 与 SGIP_BIND', text: '专用 SGIP 方式先由客户端 SP 建立 TCP 连接，再发 BIND；网关以 BIND_RESP 回应。协议还定义网关主动连接 SP 的绑定方式，因此实际拓扑可有反向建链。' },
  { title: '提交短信', label: 'SGIP_SUBMIT', text: '平台发送 SGIP_SUBMIT，把目标号码、业务类型和短信内容交给网关。SGIP 消息头使用 12 字节复合序列号，请求应答按序列号配对；状态报告另带原 SUBMIT 的序列号来关联消息。' },
  { title: '短信投递', label: '网关 → 短信中心 → 手机', text: '网关把消息交给短信中心并完成终端投递。本动画把运营商内部网络折叠成示意链路，手机收到时才表示终端投递成功。' },
  { title: '状态报告', label: 'SGIP_REPORT', text: '网关用 SGIP_REPORT 推送与原消息关联的状态，平台以 SGIP_REPORT_RESP 确认收到报告，再把结果通知业务系统。报告状态与 SUBMIT 受理应答含义不同。' },
  { title: '用户上行', label: 'SGIP_DELIVER', text: '用户回复后，网关以 SGIP_DELIVER 推送上行内容。平台回送 SGIP_DELIVER_RESP 确认接收，并按服务号码绑定关系把回复转给企业系统。' },
  { title: '连接维护', label: 'SGIP_UNBIND', text: '业务结束后发送 SGIP_UNBIND 解除绑定，网关返回 SGIP_UNBIND_RESP。SGIP 1.2 没有与 CMPP ACTIVE_TEST 同名的心跳命令；保活和重连需结合链路策略处理。' },
]
type Fields = NonNullable<Interaction['fields']>
const seq = (node: number, time: string, serial: number) => `node=${node} · time=${time} · serial=${serial}`
const bind = seq(9001, '1223120000', 1000)
const submit = seq(9001, '1223120000', 1001)
const report = seq(9002, '1223120100', 1002)
const deliver = seq(9002, '1223120120', 1003)
const unbind = seq(9001, '1223120130', 1004)
function packet(stage: number, command: string, sequence: string, from: number, request: boolean, title: string, summary: string, fields: Fields = []): Interaction {
  const name = `SGIP_${command}${request ? '' : '_RESP'}`
  return { stage, layer: 'SGIP', from, to: from === 2 ? 1 : 2, name, title, summary, status: title, packetKind: request ? 'message' : 'response', durationMs: 2100, fields: [['SequenceNumber', sequence, '12 字节序列号由请求方节点号、时间（MMDDhhmmss）和流水号组成。应答回显请求序列号。'], ...fields] }
}
function event(stage: number, layer: string, from: number, to: number, name: string, title: string, summary: string, packetKind: SceneEvent['packetKind'] = 'message', fields: Fields = []): Interaction {
  return { stage, layer, from, to, name, title, summary, status: title, packetKind, durationMs: 1900, fields }
}
export const events: Interaction[] = [
  event(0, 'TCP', 1, 2, 'SYN', '建立 TCP 连接', '平台连接短信网关。'),
  event(0, 'TCP', 2, 1, 'SYN + ACK', '网关确认连接', '网关确认连接请求。', 'response'),
  event(0, 'TCP', 1, 2, 'ACK', '连接就绪', '双方可以交换 SGIP 报文。'),
  packet(0, 'BIND', bind, 1, true, '请求绑定', '服务提供方提交登录信息与认证参数。', [['LoginName', 'SP-9001', '虚构接入标识'], ['Password', '已省略', '认证敏感字段不展示'], ['SPNumber', '9001', '服务提供方代码'], ['Version', '0x12', 'SGIP 1.2']]),
  packet(0, 'BIND', bind, 2, false, '绑定成功', '网关返回成功状态，连接进入可用状态。', [['Result', '0', '成功']]),
  event(1, 'HTTPS', 0, 1, 'POST /sms', '企业提交短信请求', '企业系统通过 HTTPS 提交目标号码和短信内容，平台校验请求后选择联通 SGIP 通道。', 'request', [['to', '86138****2345', '虚构目标号码'], ['text', '取件码 8526', '短信正文']]),
  packet(1, 'SUBMIT', submit, 1, true, '提交取件通知', '向网关提交短信，要求返回投递报告。', [['SPNumber', '9001', '服务提供方代码'], ['ChargeNumber', '0000000000000', '免费示例计费号码'], ['UserNumber', '86138****2345', '虚构目标号码'], ['CorpId', '9001', '企业代码示例'], ['ServiceType', 'LOGISTICS', '业务类型'], ['FeeType', '00', '计费类型示例'], ['FeeValue', '0', '费用值示例'], ['GivenValue', '0', '赠送值示例'], ['TP_pid', '0', '协议标识示例'], ['TP_udhi', '0', '头部标记示例'], ['MessageCoding', '15', '本例约定使用 GBK 编码'], ['MessageLength', '37', 'GBK 正文共 37 字节'], ['MessageContent', '【业务通知】取件码 8526，请及时领取。', '短信正文']]),
  packet(1, 'SUBMIT', submit, 2, false, '网关受理', 'SUBMIT_RESP 回显提交序列号。网关后续通过报告中的 SubmitSequence 关联本次提交。', [['Result', '0', '提交成功']]),
  event(2, '投递', 2, 3, '转交短信中心', '进入运营商投递', '短信网关把消息交给短信中心。'),
  event(2, '投递', 3, 4, '短消息', '投递到手机', '用户设备收到取件通知。', 'message', [['正文', '取件码 8526', '教学节选']]),
  event(3, '投递', 3, 2, 'DELIVRD', '生成投递报告', '短信中心向网关返回终端投递结果。'),
  packet(3, 'REPORT', report, 2, true, '推送送达报告', 'SGIP_REPORT 携带所关联的原 SUBMIT 序列号和投递状态；报告本身也有独立序列号，响应回显报告序列号。', [['ReportType', '0', '对先前 SUBMIT 的状态报告'], ['SubmitSequence', submit, '关联原 SUBMIT 的 12 字节序列号'], ['UserNumber', '86138****2345', '虚构目标号码'], ['SPNumber', '9001', '服务提供方代码'], ['SubmitDate', '261223120000', '示例提交时间'], ['DoneDate', '261223120100', '示例完成时间'], ['State', '0', '成功示例'], ['ErrorCode', '0', '成功示例']]),
  packet(3, 'REPORT', report, 1, false, '确认送达报告', '平台按报告序列号确认接收。'),
  event(3, 'HTTPS', 1, 0, 'POST /status', '通知企业系统', '平台向业务系统报告短信送达。', 'message', [['message_id', 'SMS-9001', '平台业务编号'], ['status', 'DELIVRD', '投递状态']]),
  event(4, '投递', 4, 3, '回复 1', '用户发起回复', '用户发送「1」申请送货上门。'),
  packet(4, 'DELIVER', deliver, 2, true, '推送用户上行', 'SGIP_DELIVER 把用户上行消息交给服务提供方。', [['UserNumber', '86138****2345', '虚构发信号码'], ['SPNumber', '9001', '目标服务提供方'], ['MessageCoding', '15', '本例约定使用 GBK 编码'], ['MessageLength', '1', '正文长度示例'], ['MessageContent', '1', '用户回复']]),
  packet(4, 'DELIVER', deliver, 1, false, '确认上行消息', '平台回送 SGIP_DELIVER_RESP 确认收到。'),
  event(4, 'HTTPS', 1, 0, 'POST /inbound', '转交用户回复', '平台把回复转给绑定的企业系统。', 'message', [['from', '86138****2345', '虚构用户号码'], ['text', '1', '回复正文']]),
  packet(5, 'UNBIND', unbind, 1, true, '解除绑定', '计划维护时结束 SGIP 会话。'),
  packet(5, 'UNBIND', unbind, 2, false, '会话结束', '网关确认解除绑定。'),
]
export const scene = { title: '取件通知与回复', actors, events, regions: [{ label: '短信运营商网络', x: 321, y: 44, width: 306, height: 370 }] }
