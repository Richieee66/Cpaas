import type { Actor } from './animation'
import type { Interaction, Stage } from './smpp'

export const spec = 'https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview'

export const lesson = {
  title: 'WhatsApp',
  protocols: 'Cloud API · Webhook',
  overview: '中国商家向英国买家发送订单 #9527 的发货通知。商家怎样知道买家读过消息？买家回复后，客服又怎样收到？沿着同一笔订单，跟踪两层 HTTPS 回调。',
  assumptions: '企业已授权 CPaaS 使用业务号码，发货模板已审核通过。企业接口为教学示例，手机侧只演示业务动作。所有数据均为模拟。',
  facts: [['主动发送','Cloud API'],['第一层回调','Meta → CPaaS'],['第二层回调','CPaaS → 企业']],
  layers: ['配置','API','Webhook','事件'].map(id => ({id})),
}
const actors: Actor[] = [
  {id:'企业',name:'中国电商客服',kind:'application',description:'提交订单通知，接收买家咨询',x:90,y:305},
  {id:'CPaaS',name:'消息平台',kind:'platform',description:'关联消息并转发回调',x:290,y:170},
  {id:'Meta',name:'WhatsApp Cloud API',kind:'gateway',description:'投递消息并通知平台',x:490,y:305},
  {id:'用户',name:'英国买家',kind:'user',description:'阅读发货通知并回复',x:690,y:170},
]
export const stages: Stage[] = [
  {title:'注册与订阅',label:'回调地址与 WABA',text:'买家联系的是商家的 WhatsApp 号码，Meta 怎么知道该通知哪台服务器？CPaaS 先登记公开的 HTTPS 回调地址。Meta 发起 GET 验证，平台核对令牌后原样返回挑战值。\n接下来，管理员选择 messages 字段，并把应用订阅到商家的 WhatsApp 商业账号。这样，用户来信和发送状态都会发到这个地址。',glossary:[['WABA','企业的 WhatsApp 商业账号，可关联多个业务号码。'],['Verify Token','配置时约定的验证字符串。日常 POST 使用应用密钥验签。']]},
  {title:'提交消息',label:'订单 #9527 · Cloud API',text:'订单 #9527 发货后，商家把买家号码和订单号提交给 CPaaS。平台选用商家的业务号码，把订单号填进已审核的模板，再调用 Meta 的 Cloud API。\nMeta 受理后返回 wamid.ABC123。平台把它与企业拿到的 MSG10001 关联起来。稍后收到回调时，就能查到这条通知属于哪笔订单。',glossary:[['Phone Number ID','发送接口路径中的 10001 标识商家的业务号码。请求体里的 to 指向买家。'],['wamid','WhatsApp 给消息分配的标识。拿到编号时，消息可能还没送达。']]},
  {title:'状态回调',label:'发送 → 送达 → 已读',text:'看 Meta 两侧的箭头。绿色信封向买家移动时，蓝色回调把 sent 通知传给平台。消息投递无需等待回调确认。买家设备收到消息后，Meta 才会通知 delivered。两条链路的相对速度仅作示意。\n注意两次 200 OK。第一次由平台回复 Meta，第二次由商家回复平台。它们各自确认收到了一次通知。买家是否已读，要看回调中的 read。',glossary:[['statuses','发送状态数组。id 指向原消息，status 表示进度。'],['200 OK','接收服务器确认本次请求成功，不能据此判断买家是否已读。'],['已读回执','这里演示能收到已读通知的情况。没有 read 时保留最后已知状态。']]},
  {title:'接收用户消息',label:'买家回复 → 企业客服',text:'买家引用发货通知，问订单什么时候到。Meta 通过同一个回调地址推送消息。此时要读的是 messages 数组里的正文和发送者信息。\nCPaaS 根据企业账号和业务号码找到商家，再用引用的原消息 ID 找到订单 #9527。客服收到咨询时，就能看到买家在问哪笔订单。',glossary:[['messages.id','这条咨询有自己的编号 wamid.XYZ789，可用于识别重复投递。'],['context.id','当用户引用原消息时，这个字段指向被引用的消息。本例为 wamid.ABC123。']]},
  {title:'失败与重试',label:'响应丢失、去重与乱序',text:'重演同一条咨询。CPaaS 已经保存了消息，返回的 200 OK 却在途中丢失。Meta 等不到确认，会再次投递。平台核对业务号码和消息 ID 后，只返回确认，客服仍只看到一条咨询。\n状态通知也可能迟到。若已收到 read，随后才收到早先的 delivered，平台会记录这次回调，同时保留已读状态。',glossary:[['退避','Meta 在投递失败或响应非 200 时逐渐降低重试频率，最长重试 7 天。'],['幂等','同一事件多次投递，只产生一次业务效果。'],['两层重试','如果仅企业端失败，CPaaS 按企业接口约定重试，已确认的 Meta 回调不受影响。']]},
]
function step(stage: number, layer: Interaction['layer'], from: number, to: number,
  name: string, title: string, summary: string, status: string, fields: Interaction['fields'],
  packetKind: Interaction['packetKind'] = 'request'): Interaction {
  return {stage, layer, from, to, name, title, summary, status, fields, packetKind,
    durationMs: 2500, annotation: {label:title, detail:name}}
}

const out = 'wamid.ABC123'
const incoming = 'wamid.XYZ789'
const local = 'MSG10001'
const question = 'When will my order arrive?'
const json = (data: object) => JSON.stringify(data, null, 2)
const envelope = (data: object) => json({object:'whatsapp_business_account',entry:[{id:'888888',changes:[{
  field:'messages',value:{messaging_product:'whatsapp',metadata:{phone_number_id:'10001'},...data}
}]}]})
const ok = (from:number, to:number, stage:number, status:string) =>
  step(stage,'Webhook',from,to,'200 OK',from === 1 ? '平台确认接收' : '企业确认接收',
    from === 1 ? 'CPaaS 验签并可靠保存事件后返回 200。Meta 可以结束本次投递，企业端的处理独立进行。' :
    '企业接口返回 200，第二层回调完成。这个响应只发给 CPaaS。',status,[['HTTP 状态','200','本次通知已接收']],'response')

function receipt(code:string, label:string, time:string): Interaction[] {
  const status = '消息' + label
  return [
    {...step(2,'Webhook',2,1,'POST · '+code,'通知'+label,
      'Meta 向已验证的地址发起新请求。CPaaS 用 statuses.id 找到 MSG10001，并将订单通知更新为“'+label+'”。',status,
      [['POST','/whatsapp/webhook','第一层回调'],['statuses.id',out,'与提交时返回的 ID 相同'],['status',code,label],['timestamp',time,'事件发生时间']]),
      json:envelope({statuses:[{id:out,status:code,timestamp:time,recipient_id:'447700900123'}]}),messageState:label},
    ok(1,2,2,status),
    {...step(2,'Webhook',1,0,'POST /events','转告企业'+label,'平台把 Meta 的消息 ID 换成企业认识的 MSG10001，向商家的回调地址发送状态。',status,
      [['message_id',local,'企业按此编号找到订单 #9527'],['status',code,label]]),json:json({event:'message.status',message_id:local,status:code})},
    ok(0,1,2,status),
  ]
}
const inbound: Interaction = {
  ...step(3,'Webhook',2,1,'POST /whatsapp/webhook','推送买家回复','Meta 仍用 messages 订阅，但这次 value 中出现的是 messages 数组。引用回复的 context.id 指向原发货通知。','收到买家咨询',[
    ['X-Hub-Signature-256','sha256=…','使用应用密钥对原始请求体计算 HMAC-SHA256 并核对'],
    ['entry.id','888888','所属 WABA'],['phone_number_id','10001','业务号码对应中国商家'],['messages.id',incoming,'买家回复有独立编号'],['context.id',out,'买家引用的发货通知'],['text.body',question,'我的订单什么时候到？']]),
  json:envelope({messages:[{from:'447700900123',id:incoming,context:{id:out},timestamp:'1797609700',type:'text',text:{body:question}}]}),
}

export const events: Interaction[] = [
  step(0,'配置',1,2,'Callback URL','登记回调地址','管理员在 Meta 后台填写接收地址和双方约定的验证字符串。','等待验证',[
    ['Callback URL','https://example.com/whatsapp/webhook','后续验证和通知都发到这里'],['Verify Token','demo-token','教学占位值']]),
  step(0,'HTTPS',2,1,'GET /whatsapp/webhook','验证地址','Meta 在 URL 查询参数中带上验证字符串和随机挑战值。接收方先核对模式与字符串。','验证请求到达',[
    ['hub.mode','subscribe','订阅验证'],['hub.verify_token','demo-token','与配置值核对'],['hub.challenge','482617','通过验证后原样返回']]),
  step(0,'HTTPS',1,2,'200 OK','返回挑战值','核对通过，CPaaS 在响应正文中原样返回 482617。Meta 比对成功后确认这个地址可用。','地址已验证',[['响应正文','482617','纯文本挑战值']],'response'),
  step(0,'配置',1,2,'messages','订阅消息事件','管理员订阅 messages 字段，并将应用订阅到对应的 WhatsApp 企业账号。验证地址和选择事件只需在接入时配置。','订阅已生效',[['订阅应用','POST /888888/subscribed_apps','将应用订阅到企业账号'],['field','messages','包括用户消息和出站消息的状态变化']]),

  {...step(1,'API',0,1,'POST /messages','提交发货通知','商家提交订单 #9527。CPaaS 校验客户身份，选用业务号码 10001，生成平台编号 MSG10001。','企业已提交',[['订单号','9527','发货模板的变量']]),json:json({to:'447700900123',template:'order_shipped',order_id:'9527'})},
  {...step(1,'API',1,2,'POST /10001/messages','调用发送接口','CPaaS 使用访问令牌调用 Cloud API。这里由平台主动请求 Meta，收件人是英国买家。','等待受理',[['Authorization','Bearer <ACCESS_TOKEN>','调用 API 的凭证'],['模板正文','Your order #9527 has been shipped.','订单 #9527 已发货。']]),json:json({messaging_product:'whatsapp',to:'447700900123',type:'template',template:{name:'order_shipped',language:{code:'en_US'},components:[{type:'body',parameters:[{type:'text',text:'9527'}]}]}})},
  {...step(1,'API',2,1,'200 OK · wamid','返回消息编号','Meta 已受理请求。平台保存两端编号的对应关系，后续回调才能找到这笔订单。此时还无法判断买家是否收到。','Meta 已受理',[['Meta 编号',out,'用于追踪后续状态'],['平台编号',local,'对应订单 #9527']],'response'),json:json({messages:[{id:out}]}),messageState:'已受理'},
  step(1,'API',1,0,'202 Accepted','返回平台编号','商家保存 MSG10001。后续由 CPaaS 主动通知这条消息的进度。','等待状态回调',[['message_id',local,'平台受理编号']],'response'),
  ...receipt('sent','已发送','1797609600').map((event, index, group) => ({
    ...event,
    delivery: {from: 2, to: 3, start: index / (group.length + 1), end: (index + 1) / (group.length + 1)},
  })),
  {...step(2,'事件',2,3,'订单 #9527','买家收到通知','WhatsApp 将发货通知送达用户设备，触发送达事件。','已送达设备',[['正文','Your order #9527 has been shipped.','订单已发货']],'message'),
    delivery: {from: 2, to: 3, start: .8, end: 1, arrival: true}},
  ...receipt('delivered','已送达','1797609605'),
  step(2,'事件',3,2,'已读事件','买家阅读通知','买家打开对话。本例可以获得已读回执，平台还要等 Meta 的通知。','买家已打开',[['原消息',out,'手机侧行为示意']],'message'),
  ...receipt('read','已读','1797609630'),
  step(3,'事件',3,2,'引用回复','买家询问到货时间','买家引用这条发货通知，询问订单什么时候到。Meta 根据目标企业号码找到订阅该账号的应用。','买家发来回复',[['正文',question,'我的订单什么时候到？']],'message'),
  inbound,ok(1,2,3,'咨询已保存'),
  {...step(3,'Webhook',1,0,'POST /events','转交商家客服','CPaaS 根据 WABA 和业务号码 10001 找到商家，再根据引用关系把咨询关联到订单 #9527。','客服收到咨询',[['消息编号',incoming,'独立的入站消息']]),json:json({event:'message.received',message_id:incoming,reply_to:local,content:question})},
  ok(0,1,3,'客服已接收'),
  {...inbound,stage:4,title:'重演首次推送',annotation:{label:'重演首次推送',detail:'wamid.XYZ789'},summary:'从同一条买家回复重新演示故障分支。假设平台已保存这条咨询，准备返回 200。'},
  {...step(4,'Webhook',1,2,'超时','确认途中丢失','200 响应未到达 Meta。发送方无法知道接收方是否已保存事件，稍后会重试。','等待重试',[['Meta 收到的响应','无','超时并非 HTTP 状态码']],'response'),lost:true},
  {...inbound,stage:4,title:'重投同一消息',annotation:{label:'重投同一消息',detail:incoming},summary:'对比两次 POST，业务号码和消息 ID 完全一致。平台发现记录已存在，不再生成第二条客服咨询。',status:'已识别重复消息'},
  ok(1,2,4,'重试结束'),
  {...receipt('delivered','已送达','1797609605')[0],stage:4,title:'迟到的送达回执',annotation:{label:'迟到的回执',detail:'delivered'},messageState:'已读',status:'保留已读',summary:'另一种情况是旧的 delivered 通知晚于 read 到达。按消息和接收人保留较高进度，记录事件时间，不能让已读退回已送达。'},
  ok(1,2,4,'已读 · 咨询仅一条'),
]
export const scene = {title:'订单通知与回复', actors, events}
