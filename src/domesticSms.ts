import type { Actor } from './animation'
import type { Interaction, Stage } from './smpp'

export const spec = 'https://doc.chuanglan.com/document/5DVKQ8ZI5JHOD0BI'
export const lesson = {
  title: '国内短信',
  protocols: '企业 HTTPS → CPaaS → 国内运营商',
  overview: '从企业接入和签名、模板准备开始，跟随一条通知短信经过平台校验、风控、通道路由、运营商网络并到达用户，最后观察状态回传。',
  facts: [['业务场景', '通知短信'], ['短信签名', '【示例品牌】'], ['短信模板', '取件通知 TPL-1001']],
  assumptions: '成功路径的教学示意。签名、模板和资质审核要求会因供应商及运营商而异；运营商内部网络节点作概括展示。',
  layers: ['配置', 'HTTPS', '平台处理', 'CMPP', '运营商网络', '投递'].map(id => ({ id })),
}
const actors: Actor[] = [
  { id: '企业', name: '企业系统', description: '完成接入准备并提交短信', kind: 'application', x: 70, y: 300 },
  { id: 'CPaaS', name: '短信平台', description: '校验请求、风控并选择通道', kind: 'platform', x: 220, y: 150 },
  { id: 'ISMG', name: '移动短信网关', description: '受理平台提交的短信', kind: 'gateway', x: 375, y: 300 },
  { id: 'SMSC', name: '短信中心', description: '存储、路由并产生状态报告', kind: 'database', x: 525, y: 150 },
  { id: 'MSC', name: '移动核心网与基站', description: '定位终端并完成无线下发', kind: 'network', x: 660, y: 300 },
  { id: '用户', name: '用户手机', description: '接收短信', kind: 'mobile', x: 724, y: 150 },
]
export const stages: Stage[] = [
  { title: '接入准备', label: '实名报备 · 子端口 · 引流模板', text: '平台向中国移动报备企业实名资料和签名，绑定子端口 9527。本例的模板含查询链接，也要向运营商报备。' },
  { title: '提交请求', label: '企业 → HTTPS → 平台', text: '企业系统按已配置的 API 账号和出口 IP 调用短信接口，提交目标号码、模板及变量。平台先校验调用身份。' },
  { title: '参数与内容校验', label: '号码 · 模板 · 签名 · 风控', text: '平台检查号码格式、模板归属、变量完整性和签名关联，再执行内容与发送策略检查。任一校验未通过，请求会在平台侧结束。' },
  { title: '选择发送通道', label: '按号码与策略路由', text: '平台根据目标号码、通道覆盖和当前策略选择运营商接入线路。本例中 B 通道拥塞，C 通道未完成报备，选用 A 通道。' },
  { title: '运营商网络投递', label: '网关 → SMSC → 用户手机', text: '运营商网关把短信交给短信中心。短信中心查询目标用户所在网络并尝试下发；终端暂不可达时，可能按短信有效期和运营商策略重试。' },
  { title: '状态回传', label: 'DLR → 平台 → 企业', text: '短信中心生成投递状态，经运营商网关返回平台。平台再按回调配置把最终状态通知企业，用业务请求 ID 关联原请求。' },
]
type Fields = NonNullable<Interaction['fields']>
const processing = { 'API 鉴权': 2600, '参数校验': 4800, '内容风控': 4400, '路由决策': 5900 }
type Check = keyof typeof processing
function event(stage: number, layer: string, from: number, to: number, name: string, title: string, summary: string, fields: Fields = [], response = false): Interaction {
  return { stage, layer, from, to, name, title, summary, status: title, packetKind: response ? 'response' : 'message', durationMs: processing[name as Check] ?? 1900, annotation: { label: title, detail: name }, fields }
}
export const events: Interaction[] = [
  event(0, '配置', 0, 1, '企业认证申请', '提交企业认证', '企业提交主体认证资料，申请开通短信服务。'),
  event(0, '配置', 1, 0, '认证通过', '开通短信账号', '平台完成企业认证并开通短信账号。', [], true),
  event(0, '配置', 0, 1, '签名归属证明', '提交资质与签名', '企业提交实名资料、签名和归属证明。', [['签名','【示例品牌】','企业申请的签名']]),
  event(0, '配置', 1, 2, '企业实名与签名', '向移动报备', '平台初审后，将企业资质、实名信息和签名提交给中国移动。'),
  event(0, '配置', 2, 1, '实名与签名通过', '移动确认报备', '运营商确认企业实名与签名报备通过。', [], true),
  event(0, '配置', 1, 0, '子端口 9527', '签名已绑定', '本例中平台将签名绑定到移动通道 A 的子端口 9527，发送时附在主接入号后。', [['主接入号','106XXXX','示例号码'],['子端口','9527','本通道的扩展码'],['发送号码','106XXXX9527','手机显示的示例号码']], true),
  event(0, '配置', 0, 1, '取件通知 · 含链接', '提交引流模板', '企业提交取件通知和固定查询链接。', [['模板','【示例品牌】您的取件码为 {code}。查询 t.example/p','示例模板']]),
  event(0, '配置', 1, 2, '模板与查询链接', '向移动报备', '平台将带链接的模板和对应签名提交给运营商。'),
  event(0, '配置', 2, 1, '引流模板通过', '移动确认模板', '运营商确认模板及链接报备通过。', [], true),
  event(0, '配置', 1, 0, 'TPL-1001', '通知模板可用', '企业可用该模板发送取件通知。', [], true),
  event(0, '配置', 0, 1, 'API 配置', '配置账号与 IP', '企业配置 API 凭证和出口 IP 白名单，完成发送接入。'),
  event(1, 'HTTPS', 0, 1, 'POST /sms', '企业提交短信请求', '企业通过 HTTPS 提交目标号码、模板和变量。', [['mobile', '138****1234', '虚构脱敏号码'], ['template_id', 'TPL-1001', '已审核模板'], ['code', '8526', '取件码'], ['签名', '【示例品牌】', '已报备'], ['request_id', 'REQ-20261223-01', '企业侧请求编号']]),
  event(1, '平台处理', 1, 1, 'API 鉴权', '验证调用身份', '检查账号凭证、请求时间和出口 IP 白名单。', [['auth', '通过', '身份校验']]),
  event(2, '平台处理', 1, 1, '参数校验', '检查号码与模板', '验证号码格式、模板归属、签名状态和变量是否匹配。', [['mobile', '格式有效', '号码校验'], ['template_id', '已审核并绑定', '模板和账号匹配']]),
  event(2, '平台处理', 1, 1, '内容风控', '检查发送内容', '平台执行内容规则、频率和黑名单策略检查。'),
  event(2, 'HTTPS', 1, 0, '202 Accepted', '平台返回受理编号', '平台确认请求已进入处理流程；最终送达状态稍后回传。', [['message_id', 'MSG-20261223-01', '平台消息编号']], true),
  event(3, '平台处理', 1, 1, '路由决策', '匹配发送通道', '根据目标号码和可用线路选择承载通道。', [['目标网络', '中国移动', '示例路由结果'], ['通道', '移动短信通道 A', '虚构通道名称']]),
  event(3, 'CMPP', 1, 2, 'CMPP_SUBMIT', '通道 A · 子端口 9527', '平台通过所选运营商接入协议提交短信和送达报告请求。', [['Src_Id','106XXXX9527','主接入号 + 子端口 9527'], ['report', 'true', '请求状态报告']]),
  event(3, 'CMPP', 2, 1, 'CMPP_SUBMIT_RESP', '网关受理短信', '网关返回受理结果和消息编号；此时还未确认终端送达。', [['result', '0', '受理成功'], ['gateway_msg_id', 'GW-70001', '虚构网关编号']], true),
  event(4, '运营商网络', 2, 3, '转交短信中心', '进入运营商网络', '接入网关把短信交给短信中心处理。'),
  event(4, '运营商网络', 3, 4, '查询用户位置', '定位服务用户', '短信中心查询用户当前归属网络及可达状态。'),
  event(4, '运营商网络', 4, 5, '下发短信', '投递到用户手机', '核心网经基站向目标手机下发短信。'),
  event(4, '投递', 5, 4, '终端接收', '手机收到短信', '手机收到来自 106XXXX9527 的取件通知。', [['正文','【示例品牌】您的取件码为 8526。查询 t.example/p','示例通知']], true),
  event(4, '投递', 4, 3, '终端确认', '返回接收结果', '核心网向短信中心返回终端接收结果。', [], true),
  event(5, '运营商网络', 3, 2, 'DELIVERY_REPORT', '运营商生成状态报告', '短信中心生成最终投递结果并送回接入网关。'),
  event(5, 'CMPP', 2, 1, 'CMPP_DELIVER', '网关回传投递报告', '运营商网关向平台推送最终状态。', [['gateway_msg_id', 'GW-70001', '关联网关受理编号'], ['stat', 'DELIVRD', '已送达']]),
  event(5, 'HTTPS', 1, 0, 'POST /callback', '平台通知企业结果', '平台按企业配置的回调地址推送最终状态。', [['request_id', 'REQ-20261223-01', '关联企业原请求'], ['status', 'delivered', '最终状态']]),
  event(5, 'HTTPS', 0, 1, '200 OK', '企业确认回调', '企业系统确认收到状态通知。', [], true),
]
export const scene = { title: '国内短信通知', actors, events, regions: [{ label: '中国运营商网络', x: 320, y: 45, width: 408, height: 370 }] }
