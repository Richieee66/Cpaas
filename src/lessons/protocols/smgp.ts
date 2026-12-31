import type { Actor, SceneEvent, Interaction, Stage } from '../../engine/types'

export const spec = 'https://www.ctiforum.com/standard/2001/TC1-SMGPSpecification.htm'
export const lesson = {
  entities: [
    ['SP · 服务提供方', '本例由 CPaaS 短信平台接收企业请求，向中国电信网关提交短信。'],
    ['ISMG · 电信短信网关', '中国电信用它验证接入方，向短信中心转交短信，并把回执和用户回复送回平台。'],
    ['SMSC · 短信中心', '存储短信，安排向手机投递，并反馈投递结果。'],
  ] as const,
  glossary: [
    ['MT · 下行短信', '企业经平台向用户手机发送的取件通知。'],
    ['MO · 上行短信', '用户从手机回复的短信，经运营商送回企业。'],
    ['消息编号', '网关受理后分配的标识，平台据此将后续投递结果关联到原短信。'],
  ] as const,
  title: '中国电信',
  protocols: 'SMGP 3.0 / TCP',
  englishName: 'Short Message Gateway Protocol',
  chineseName: '中国电信短信网关协议',
  overview: '短信平台通过 SMGP 接入中国电信网关。投递报告和用户回复都通过 DELIVER 传递。',
  demo: '平台通过 SMGP 3.0 发送取件通知。观察网关受理和手机送达的时间差，再看平台如何识别用户回复。',
  facts: [['接入协议', 'SMGP 3.0 / TCP'], ['业务号码', '1069009527'], ['服务提供方', 'SP-9001']] as const,
  layers: ['TCP', 'SMGP', '投递'].map(id => ({ id })),
}
const actors: Actor[] = [
  { id: '企业应用', name: '企业系统', description: '提交取件通知并接收报告', kind: 'application', x: 80, y: 300 },
  { id: 'CPaaS', name: '短信平台', description: '维护登录会话并关联消息', kind: 'platform', x: 230, y: 150 },
  { id: 'ISMG', name: '短信网关', description: '认证服务提供方并转发消息', kind: 'gateway', x: 390, y: 300 },
  { id: 'SMSC', name: '短信中心', description: '存储和转发短信', kind: 'database', x: 550, y: 150 },
  { id: '用户', name: '移动用户', description: '接收短信并回复', kind: 'user', x: 700, y: 300 },
]
export const stages: Stage[] = [
  { title: '建立连接', label: 'TCP 与 SMGP_LOGIN', text: '平台先建立 TCP 连接，再发送 SMGP_LOGIN，携带客户端标识、认证信息、时间戳和版本。网关用 SMGP_LOGIN_RESP 返回登录状态及认证相关结果。登录成功后可提交短信。' },
  { title: '提交短信', label: 'SMGP_SUBMIT', text: '平台发送 SMGP_SUBMIT，携带目标号码、短信内容和业务属性。SMGP_SUBMIT_RESP 使用相同 Sequence_Id 应答并返回 Msg_Id。网关受理并不代表终端已收到。' },
  { title: '短信投递', label: '网关 → 短信中心 → 手机', text: '短信网关将消息交给短信中心并完成终端投递。运营商内部路由在图中作教学简化；手机接收后，网关异步推送状态报告。' },
  { title: '状态报告', label: 'SMGP_DELIVER / IsReport', text: '网关通过 SMGP_DELIVER 推送下行短信状态报告。IsReport 表明该 DELIVER 是报告类型；报告内容引用原消息编号和投递状态。平台发送 SMGP_DELIVER_RESP 确认接收。', glossary: [['上行消息分流', '网关用同一类报文传递用户回复和投递报告。平台根据报告标志区分两者。']] },
  { title: '用户上行', label: 'SMGP_DELIVER / 普通短信', text: '普通上行消息也通过 SMGP_DELIVER 到达服务提供方，但 IsReport 为普通消息标志，正文是用户回复。平台回送 SMGP_DELIVER_RESP 后转发给业务系统。' },
  { title: '连接维护', label: 'SMGP_ACTIVE_TEST 与 EXIT', text: '空闲时平台发送 SMGP_ACTIVE_TEST，网关返回响应以确认会话仍可用。维护结束后通过 SMGP_EXIT 释放登录会话；连接重建策略按实际接入约定处理。' },
]
type Fields = NonNullable<Interaction['fields']>
function packet(stage: number, command: string, sequence: number, from: number, request: boolean, title: string, summary: string, fields: Fields = []): Interaction {
  const name = `SMGP_${command}${request ? '' : '_RESP'}`
  return { stage, layer: 'SMGP', from, to: from === 2 ? 1 : 2, name, title, summary, status: title, packetKind: request ? 'message' : 'response', durationMs: 2100, fields: [['Sequence_Id', String(sequence), '请求与应答配对'], ...fields] }
}
function event(stage: number, layer: string, from: number, to: number, name: string, title: string, summary: string, packetKind: SceneEvent['packetKind'] = 'message', fields: Fields = []): Interaction {
  return { stage, layer, from, to, name, title, summary, status: title, packetKind, durationMs: 1900, fields }
}
export const events: Interaction[] = [
  event(0, 'TCP', 1, 2, 'SYN', '建立 TCP 连接', '平台连接短信网关。'),
  event(0, 'TCP', 2, 1, 'SYN + ACK', '网关确认连接', '网关确认连接请求。', 'response'),
  event(0, 'TCP', 1, 2, 'ACK', '连接就绪', '双方可以交换 SMGP 报文。'),
  packet(0, 'LOGIN', 3000, 1, true, '请求登录', '平台提交客户端标识、认证字段和协议版本。', [['ClientID', 'SP-9001', '虚构接入标识'], ['AuthenticatorClient', '已省略', '认证摘要，不包含真实密钥'], ['LoginMode', '2', '普通登录模式示例'], ['Timestamp', '12231200', '示例时间字段'], ['Version', '0x30', 'SMGP 3.0']]),
  packet(0, 'LOGIN', 3000, 2, false, '登录成功', '网关确认登录，平台可提交业务。', [['Status', '0', '成功'], ['AuthenticatorServer', '已省略', '服务端认证字段']]),
  event(1, 'HTTPS', 0, 1, 'POST /sms', '企业提交短信请求', '企业系统通过 HTTPS 提交目标号码和短信内容，平台校验请求后选择电信 SMGP 通道。', 'request', [['to', '86138****2345', '虚构目标号码'], ['text', '取件码 8526', '短信正文']]),
  packet(1, 'SUBMIT', 3001, 1, true, '提交取件通知', '平台请求短信网关发送取件通知并返回状态报告。', [['MsgType', '0', '短信类型示例'], ['NeedReport', '1', '请求状态报告'], ['Priority', '0', '普通优先级'], ['ServiceID', 'LOGISTICS', '业务代码'], ['FeeType', '01', '计费方式示例'], ['FeeCode', '0', '费用代码示例'], ['FixedFee', '0', '费用示例'], ['UserNumber', '86138****2345', '虚构目标号码'], ['SPNumber', '1069009527', '虚构服务号码'], ['ChargeNumber', '0000000000000', '计费号码示例'], ['MessageFormat', '8', 'UCS2 编码示例'], ['MessageLength', '46', 'UCS2 正文共 23 个字符，每个字符 2 字节'], ['MessageContent', '【业务通知】您的快递已到站，取件码 8526。', '短信正文']]),
  packet(1, 'SUBMIT', 3001, 2, false, '网关受理', '网关返回 Msg_Id，后续状态报告按该编号关联。', [['Status', '0', '成功受理'], ['Msg_Id', 'SMGP-20261223-0001', '虚构网关消息编号']]),
  event(2, '投递', 2, 3, '转交短信中心', '进入运营商投递', '短信网关把消息交给短信中心。'),
  event(2, '投递', 3, 4, '短消息', '投递到手机', '用户设备收到取件通知。', 'message', [['正文', '取件码 8526', '教学节选']]),
  event(3, '投递', 3, 2, 'DELIVRD', '生成投递报告', '短信中心通知网关终端投递成功。'),
  packet(3, 'DELIVER', 3002, 2, true, '推送状态报告', 'SMGP_DELIVER 的 IsReport 表示状态报告，报告正文关联原 Msg_Id。', [['IsReport', '1', '状态报告类型'], ['Msg_Id', 'SMGP-20261223-0001', '关联原提交编号'], ['Stat', 'DELIVRD', '已送达'], ['SubmitTime', '261223120000', '示例提交时间'], ['DoneTime', '261223120100', '示例完成时间'], ['DestTerminalId', '86138****2345', '虚构目标号码'], ['SMSCSequence', '10086', '示例短信中心序列号']]),
  packet(3, 'DELIVER', 3002, 1, false, '确认状态报告', '平台通过 SMGP_DELIVER_RESP 确认收到报告。'),
  event(3, 'HTTPS', 1, 0, 'POST /status', '通知企业系统', '平台向业务系统报告短信送达。', 'message', [['message_id', 'SMS-9001', '平台业务编号'], ['status', 'DELIVRD', '投递状态']]),
  event(4, '投递', 4, 3, '回复 1', '用户发起回复', '用户发送「1」申请送货上门。'),
  packet(4, 'DELIVER', 3003, 2, true, '推送用户上行', '普通上行也使用 SMGP_DELIVER，IsReport 为普通消息标志。', [['IsReport', '0', '普通上行消息'], ['Msg_Id', 'SMGP-20261223-MO01', '虚构上行消息编号'], ['SrcTerminalId', '86138****2345', '虚构发信号码'], ['DestTerminalId', '1069009527', '目标服务号码'], ['MessageFormat', '8', 'UCS2 编码示例'], ['MessageLength', '2', '示例字节长度'], ['MessageContent', '1', '用户回复']]),
  packet(4, 'DELIVER', 3003, 1, false, '确认用户上行', '平台通过 SMGP_DELIVER_RESP 确认收到普通消息。'),
  event(4, 'HTTPS', 1, 0, 'POST /inbound', '转交用户回复', '平台把回复转给绑定的企业系统。', 'message', [['from', '86138****2345', '虚构用户号码'], ['text', '1', '回复正文']]),
  packet(5, 'ACTIVE_TEST', 3004, 1, true, '发送心跳', '平台探测登录会话是否仍可响应。'),
  packet(5, 'ACTIVE_TEST', 3004, 2, false, '心跳正常', '网关返回活动测试响应。'),
  packet(5, 'EXIT', 3005, 1, true, '请求退出', '平台结束登录会话。'),
  packet(5, 'EXIT', 3005, 2, false, '会话结束', '网关确认退出。'),
]
export const scene = { title: '取件通知与回复', actors, events, regions: [{ label: '短信运营商网络', x: 321, y: 44, width: 306, height: 370 }] }
