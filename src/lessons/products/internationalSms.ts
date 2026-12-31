import type { Actor, Interaction, Stage } from '../../engine/types'
export { spec } from '../protocols/smpp'

export const lesson = {
  entities: [
    ['CPaaS · 短信平台', '核验企业资料，处理发送方名称报备，再为验证码选择通道。'],
    ['本地通道供应商', '协助完成当地报备，将短信提交给英国运营商并回传投递结果。'],
    ['SMSC · 短信中心', '当地运营商接收、存储短信并安排投递的节点。'],
    ['MSC · 移动交换中心', '本例中负责联系用户所在网络，通过基站把短信送到手机。'],
  ] as const,
  glossary: [
    ['KYB · 企业认证', '核实企业的注册信息和业务资料。'],
    ['Sender · 发送方名称', '用户在短信发件人位置看到的名称，本例使用已报备的 EXAMPLE。'],
    ['本地通道', '通过目的地市场的本地供应商接入运营商，需满足当地报备要求。'],
  ] as const,
  title: '本地通道',
  protocols: 'HTTPS → SMPP → 英国运营商',
  englishName: 'International SMS',
  overview: '企业通过 CPaaS 向境外号码发送短信。可用的发送方名称和通道取决于目的地与供应商要求。',
  demo: '企业完成认证，为英国本地通道报备 Sender「EXAMPLE」，再发送登录验证码并接收送达回执。',
  facts: [['目的地', '英国 +44'], ['Sender', 'EXAMPLE'], ['业务场景', '登录验证码']] as const,
  layers: ['配置','平台处理','HTTPS','SMPP','运营商网络','投递'].map(id => ({ id })),
}
const actors: Actor[] = [
  { id:'企业', name:'企业系统', description:'提交资料和验证码请求', kind:'application', x: 76, y: 141 },
  { id:'CPaaS', name:'短信平台', description:'认证、校验和选路', kind:'platform', x: 253, y: 141 },
  { id:'供应商', name:'本地通道供应商', description:'承接报备并转交短信', kind:'gateway', x: 368, y: 351 },
  { id:'SMSC', name:'当地运营商', description:'短信中心存储转发并生成回执', kind:'database', x: 572, y: 351 },
  { id:'MSC', name:'核心网与基站', description:'定位并投递', kind:'network', x: 696, y: 139 },
  { id:'用户', name:'英国用户手机', description:'接收登录验证码', kind:'mobile', x: 504, y: 139 },
]
export const stages: Stage[] = [
  {title:'企业接入', label:'填写资料 · KYB 认证', text:'企业先向 CPaaS 提交企业信息和业务用途。平台核验企业身份，通过后再申请发送方名称。'},
  {title:'Sender 报备', label:'自主注册 · 本地通道', text:'Sender 是手机上显示的发送方。本例选择本地通道，按要求提交当地企业资质。报备在发送前完成，后续可复用。'},
  {title:'提交短信', label:'HTTPS · 英国验证码', text:'用户登录时，企业将号码、Sender 和验证码正文一起提交给 CPaaS。'},
  {title:'平台校验与路由', label:'识别目的地 · 匹配线路', text:'平台根据目的地和 Sender 的报备范围筛选线路，再检查线路可用性。'},
  {title:'通道提交', label:'SMPP · 本地通道供应商', text:'平台通过已建立的 SMPP 连接请求投递。供应商返回的编号用于稍后匹配送达报告。'},
  {title:'当地运营商投递', label:'短信中心 · 基站 · 手机', text:'以英国本地收信为例，短信中心查询服务网络，经核心网和基站将验证码送到手机。'},
  {title:'状态回传', label:'DLR · 企业回调', text:'运营商生成投递报告。平台通过供应商消息编号找到原请求，再把结果推送给企业。'},
]

type Fields = NonNullable<Interaction['fields']>
function send(stage:number, layer:string, from:number, to:number, name:string, title:string, summary:string, fields:Fields=[], response=false, durationMs=1950):Interaction {
  return {stage,layer,from,to,name,title,summary,fields,durationMs,status:title,packetKind:response?'response':'message'}
}
const checks = {
  KYB: ['企业信息核实', '资质核验通过', '业务用途确认'],
  '通道类型': ['国际通道查授权', '核对本地资质', '选择本地通道'],
  'API 鉴权': ['账号鉴权通过', '请求时间有效', '出口 IP 已授权'],
  '国际号码校验': ['号码格式正确', '英国号码 +44', '账号归属匹配', 'Sender 已报备'],
  '国际发送检查': ['内容审核通过', '黑名单未命中', '频率正常', '余额充足'],
  '本地线路匹配': ['匹配英国线路', '线路 B 未开通', '线路 A 已开通', '选用线路 A'],
}
function check(stage:number, name:keyof typeof checks, title:string, summary:string, duration=3900) {
  return { ...send(stage,'平台处理',1,1,name,title,summary,[],false,duration), processingLabels: checks[name] }
}
const body = 'Your verification code is 8526.'
const sender: Fields = [['Sender','EXAMPLE','企业申请的发送方名称'],['目的地','英国','本例报备范围']]
const uid: Fields = [['uid','SMS-10001','企业请求编号']]
export const events: Interaction[] = [
  send(0,'配置',0,1,'企业资料','填写并提交资料','企业填写主体信息、上传资质并说明短信用途。',[['企业名称','Example Ltd','虚构主体'],['用途','登录验证','业务场景']]),
  check(0,'KYB','核验企业身份','CPaaS 核实企业信息、资质文件和业务场景。'),
  send(0,'配置',1,0,'KYB 通过','企业认证通过','企业可以申请自主注册 Sender。',[],true),
  send(1,'配置',0,1,'EXAMPLE','申请自主注册','企业希望用自己的品牌名称发送英国验证码。',sender),
  check(1,'通道类型','选择本地通道','国际通道通常需授权书，本地通道通常需当地企业资质。本例企业具备当地资质，选择本地通道。',5400),
  send(1,'配置',0,1,'当地企业资质','补充报备资料','企业按所选通道要求补充资质和 Sender 使用证明。'),
  send(1,'配置',1,2,'EXAMPLE · UK','提交 Sender 报备','平台将申请交给本地通道供应商办理。',sender),
  send(1,'配置',2,1,'审核通过','确认报备结果','供应商确认该名称可用于本例的英国本地线路。',sender,true),
  send(1,'配置',1,0,'EXAMPLE','Sender 已开通','企业可在已开通的范围内使用 EXAMPLE。',sender,true),
  send(2,'HTTPS',0,1,'POST /sms','提交验证码','企业请求下发一条验证码，并要求返回投递结果。',[...uid,['to','+447700900123','英国示例号码'],['sender','EXAMPLE','已报备名称'],['message',body,'短信正文']],false,3200),
  check(3,'API 鉴权','验证调用身份','平台检查账号、请求时间和出口 IP。',2600),
  check(3,'国际号码校验','核对号码与 Sender','平台识别英国号码，确认 EXAMPLE 属于该账号且已完成对应报备。'),
  check(3,'国际发送检查','风控与计费检查','平台检查正文、黑名单、发送频率和可用余额。'),
  check(3,'本地线路匹配','匹配可用线路','在英国本地线路中，A 已开通 EXAMPLE 且可用，B 未开通该名称。',4500),
  send(3,'HTTPS',1,0,'202 Accepted','平台已受理','短信进入发送队列，手机送达状态仍待确认。',uid,true),
  send(4,'SMPP',1,2,'submit_sm','提交本地供应商','平台将已报备的 Sender 填入源地址，申请状态报告。',[['source_addr','EXAMPLE','发送方'],['destination_addr','447700900123','国际格式号码'],['short_message',body,'正文'],['registered_delivery','1','请求回执']]),
  send(4,'SMPP',2,1,'submit_sm_resp','供应商已受理','平台记录供应商编号，与 SMS-10001 关联。',[['message_id','UK-7001','供应商编号'],['command_status','0','受理成功']],true),
  send(5,'运营商网络',2,3,'MT','转交短信中心','供应商将短信转交英国运营商短信中心。'),
  send(5,'运营商网络',3,4,'寻址与转发','定位服务网络','短信中心获取路由信息，将短信交给服务用户的核心网。'),
  send(5,'投递',4,5,'EXAMPLE','基站下发短信','英国用户手机收到验证码。',[['Sender','EXAMPLE','手机显示名称'],['正文',body,'收到的验证码']],false,3100),
  { ...send(5,'投递',5,4,'接收确认','手机确认接收','终端确认收到短信，无法据此判断用户是否已读。',[],true,2650), notification:{sender:'EXAMPLE',body} },
  send(5,'运营商网络',4,3,'投递成功','返回投递结果','核心网把接收结果返回短信中心。',[],true),
  send(6,'运营商网络',3,2,'DLR','生成送达报告','短信中心向供应商返回送达结果。'),
  send(6,'SMPP',2,1,'deliver_sm','回传送达报告','平台用 UK-7001 匹配企业原请求。',[['receipted_message_id','UK-7001','原供应商编号'],['stat','DELIVRD','已送达']]),
  send(6,'SMPP',1,2,'deliver_sm_resp','确认收到报告','平台向供应商确认收到回执。',[],true),
  send(6,'HTTPS',1,0,'POST /callback','通知企业已送达','企业通过原请求编号更新投递状态。',[...uid,['status','delivered','已送达']]),
  send(6,'HTTPS',0,1,'200 OK','企业确认回调','企业已收到这条验证码的送达结果。',[],true),
]
export const scene = { title:'英国验证码', actors, events, regions:[{label: '英国运营商网络', x: 436, y: 34, width: 330, height: 431}] }
