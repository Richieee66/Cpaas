import type { Actor, Scene, SceneEvent } from './animation'

type Field = [name: string, value: string, meaning: string]
type Layer = string
export type Interaction = SceneEvent & {
  layer: Layer
  summary: string
  title: string
  stage: number
  messageState?: string
  json?: string
  time?: string
  bytes?: number
  seq?: number
  command?: string
  fields?: Field[]
  status?: string
}

const subscriber = '447700900123'
const origin = [
  { name: '中国企业应用', id: '企业应用', description: '向已注册的海外用户发送短信', kind: 'application', x: 105, y: 325 },
  { name: '企业短信平台', id: 'CPaaS', description: '受理请求，选择英国运营商通道', kind: 'platform', x: 283, y: 225 },
  { name: '英国运营商网关', id: 'SMSC', description: '通过 SMPP 收单，由 SMS-GMSC 完成查路和转发', kind: 'gateway', x: 468, y: 135 },
  { name: '英国号码登记库', id: 'HLR', description: '返回英国号码当前的投递路由', kind: 'database', x: 662, y: 110 },
] satisfies Actor[]

const country = '英国'
const title = '英国本地收信'
const id = 'CN-0042'
const operatorId = 'UK-7182'
const text = 'Your order is ready.'

const actors: Actor[] = [
  ...origin,
  { name: country + '运营商网络', id: country + ' MSC', description: '当前服务网络负责联系手机', kind: 'network', x: 493, y: 345 },
  { name: '收信手机', id: 'MS', description: '英国号码，身在英国', kind: 'mobile', x: 689, y: 370 },
]
export interface Stage {
  title: string
  label: string
  text: string
  glossary?: readonly (readonly [string, string])[]
}

export const lesson = {
  title: '国际短信投递',
  protocols: 'HTTPS → SMPP',
  captionTitle: '从企业应用到收信手机',
  caption: '中国企业给英国注册用户发订单通知，手机在英国本地收信。',
  overviewTitle: '企业给海外用户发短信',
  overview: '企业经 HTTPS 把短信交给平台，平台经 SMPP 直连英国运营商。运营商查询投递路由，把短信送到英国本地的收件手机，再回传结果。',
  assumptions: '仅演示成功投递；SMPP 会话已完成绑定；运营商内部采用经典 GSM 路径。HTTPS 接口与字段为教学示例。',
  facts: [['企业接入', 'HTTPS API'], ['运营商直连', 'SMPP v3.4'], ['场景', '国际短信']],
  layers: [{ id: 'HTTPS', label: 'HTTPS' }, { id: 'SMPP', label: 'SMPP' }, { id: 'MAP', label: '运营商信令（MAP）' }, { id: '投递', label: '手机投递' }],
} as const

const stages: Stage[] = [
  { title: '提交短信', label: 'HTTPS → SMPP', text: '中国企业通过 HTTPS 提交。短信平台受理后，按英国收件号码和可用通道选路，通过 SMPP 直连英国运营商。' },
  { title: '运营商投递', label: '查路与投递', text: `收件手机在英国。英国运营商先查询号码归属网络，再把短信交给${country}的当前服务网络。这里以经典 GSM 路由为例。`, glossary: [
    ['GSM', '此处用经典 2G 网络举例。实际网络可能采用其他短信投递架构。'],
    ['SMS-GMSC', '运营商短信网关，负责查询路由和转发。'],
    ['HLR', '归属运营商的号码登记库，返回网络路由信息。'],
    ['MSC', '负责联系手机的当地运营商网络节点。本例由英国网络提供服务。'],
  ] },
  { title: '回传结果', label: 'SMPP → HTTPS', text: '英国运营商通过 SMPP 回传送达结果。短信平台根据下游消息 ID 找到企业的消息 ID，再用 HTTPS Webhook 通知企业。' },
]
const event = (
  stage: number, layer: Layer, from: number, to: number, packetKind: SceneEvent['packetKind'],
  name: string, title: string, summary: string, detail: Partial<Interaction> = {},
): Interaction => ({
  stage, layer, from, to, packetKind, name, title, summary, durationMs: 1900, annotation: { label: name }, ...detail,
  fields: detail.command ? [
    ['command_id', detail.command, 'SMPP 命令标识'],
    ['command_status', '0x00000000', name.endsWith('_resp') ? 'ESME_ROK' : '请求保留值'],
    ['sequence_number', String(detail.seq), '关联请求与响应'],
    ...(detail.fields ?? []),
  ] : detail.fields,
})
const seq = 21
const receiptSeq = 51
const events = [
  event(0, 'HTTPS', 0, 1, 'message', 'POST /messages', '中国企业提交短信', `企业将订单通知发给已注册的英国号码。收件手机在英国。接口路径与字段为教学示例。`, {
    payload: '订单通知 · HTTPS', status: '企业已提交',
    annotation: { label: '提交短信', detail: 'POST /messages' },
    fields: [['to', '+' + subscriber, '已注册的英国号码'], ['text', text, '本次订单通知']],
  }),
  event(0, 'HTTPS', 1, 0, 'response', '202 Accepted', '短信平台接受发送请求', '平台返回自己的消息 ID。受理后还需要交给下游投递。', {
    annotation: { label: '202 Accepted', detail: 'message_id: ' + id }, payload: '已受理 · 202', status: '平台已受理',
    fields: [['message_id', id, '企业用这个 ID 关联 Webhook']],
  }),
  event(0, 'SMPP', 1, 2, 'message', 'submit_sm', '交给英国运营商', '短信平台通过已绑定的 SMPP 会话向英国运营商提交短信，并请求最终回执。', {
    payload: '订单通知 · SMPP', command: '0x00000004', seq,
    fields: [['destination_addr', subscriber, '英国收件号码'], ['registered_delivery', '0x01', '请求最终送达或失败结果'], ['short_message', text, '订单通知正文']],
  }),
  event(0, 'SMPP', 2, 1, 'response', 'submit_sm_resp', '英国运营商受理', '运营商返回它分配的消息 ID。短信平台把下游 ID 和企业 ID 对应起来。', {
    payload: '运营商已受理', command: '0x80000004', seq, status: '运营商已受理',
    fields: [['message_id', operatorId, '英国运营商分配的消息 ID'], ['平台内部关联', id, '同一条短信在企业侧使用的 ID']],
  }),
  event(1, 'MAP', 2, 3, 'request', 'SRI-SM', '向英国号码登记库查投递路由', '英国运营商的短信转发功能向归属登记库查询，这个号码当前由哪个服务节点负责。', { payload: '查询英国号码', annotation: { label: '查询投递路由', detail: 'SRI-SM' } }),
  event(1, 'MAP', 3, 2, 'response', 'SRI-SM result', `查到${country}运营商网络`, `登记库返回${country}当前服务节点的路由信息。`, { payload: country + '投递路由', annotation: { label: '返回投递路由', detail: '英国 MSC' } }),
  event(1, 'MAP', 2, 4, 'message', 'MT-FSM', `把短信交给${country}服务网络`, `英国运营商把短信转给当前服务节点。这次在英国网络内投递。`, { payload: '订单通知', annotation: { label: '转发至服务网络', detail: 'MT-FSM' } }),
  event(1, '投递', 4, 5, 'message', 'SMS delivery', `手机在${country}收到短信`, `${country}运营商联系手机并送出短信。`, { payload: '订单通知', annotation: { label: '向手机投递', detail: 'SMS delivery' } }),
  event(1, '投递', 5, 4, 'response', 'Mobile acknowledgement', '手机确认接收', '手机向当前服务网络确认技术层面的接收。', { payload: '手机已接收', status: '终端已接收', annotation: { label: '手机确认接收', detail: '技术层确认' } }),
  event(2, 'MAP', 4, 2, 'response', 'MT-FSM result', '英国运营商收到投递结果', '当前服务网络把投递成功结果送回英国运营商的短信转发侧。', { payload: '投递成功', annotation: { label: '投递结果', detail: 'MT-FSM result' } }),
  event(2, 'SMPP', 2, 1, 'response', 'deliver_sm', '运营商回告短信平台', '英国运营商使用 SMPP 送达回执回传结果。平台按下游 ID 找到对应的企业消息。', {
    payload: '送达回执 · SMPP', command: '0x00000005', seq: receiptSeq, status: '平台已收到回执',
    fields: [['esm_class', '0x04', '短信中心送达回执'], ['receipted_message_id', operatorId, '关联运营商受理时返回的消息 ID'], ['message_state', '0x02 · DELIVERED', '通道报告送达']],
  }),
  event(2, 'SMPP', 1, 2, 'response', 'deliver_sm_resp', '短信平台确认收到回执', '平台确认已收到这一条 SMPP 回执。', { command: '0x80000005', seq: receiptSeq }),
  event(2, 'HTTPS', 1, 0, 'response', 'POST /webhooks/sms', '短信平台通知中国企业', 'Webhook 携带平台消息 ID 与送达状态。企业可以据此更新本次发送结果。', {
    payload: '送达通知 · HTTPS', status: '企业已收到送达通知',
    annotation: { label: '送达通知', detail: 'POST /webhooks/sms' },
    fields: [['message_id', id, '与企业提交响应里的 ID 相同'], ['status', 'delivered', '本次短信已送达']],
  }),
  event(2, 'HTTPS', 0, 1, 'response', '200 OK', '企业确认收到通知', '企业的 Webhook 接口返回成功响应。', { payload: '通知已收到' }),
]
const regions = [
  { label: '英国 · 号码归属网', x: 590, y: 28, width: 145, height: 180 },
  { label: '英国 · 本地投递网络', x: 410, y: 263, width: 340, height: 217 },
]
export const scene = { title, actors, events, regions } satisfies Scene & { title: string }
export { events, stages }
export const spec = 'https://smpp.org/SMPP_v3_4_Issue1_2.pdf'
