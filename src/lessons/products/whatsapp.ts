import type { Actor, Interaction, Stage } from '../../engine/types'

export const spec = 'https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup'
export const lesson = {
  entities: [
    ['BSP · WhatsApp 业务服务商', '本例由 CPaaS 协助企业开通服务、注册号码并转交发送请求。'],
    ['WhatsApp · Meta 消息平台', '通过 Cloud API 接收请求，审核消息模板并向收件人投递消息。'],
    ['WhatsApp App', '买家使用的应用，接收订单通知并返回送达信息。'],
  ] as const,
  glossary: [
    ['WABA · WhatsApp 商业账号', '管理企业的业务号码和消息模板。'],
    ['Sender · 发件号码', '企业注册后用来向买家发送消息的 WhatsApp 号码。'],
    ['嵌入式注册', '企业从服务商页面进入 Meta 授权流程，关联商业账号并授权服务商接入。'],
    ['消息模板', '企业事先提交审核的消息格式，发送时填入订单号等变量。'],
  ] as const,
  title:'WhatsApp Business',
  protocols:'Embedded Signup · Cloud API · Webhook',
  englishName: 'WhatsApp Business Platform',
  overview: '企业通过服务商接入 WhatsApp，使用已注册的业务号码向用户发送消息。',
  demo: '企业完成嵌入式注册、Sender 注册和模板审核。买家已同意接收通知，企业在客服窗口外用模板发送订单 #9527 的发货通知，随后收到送达和已读状态。',
  facts:[['服务商','CPaaS（BSP）'],['显示名称','Example Store'],['模板','Utility · 发货通知']] as const,
  layers:['配置','API','事件','Webhook'].map(id=>({id})),
}

const actors: Actor[] = [
  {id:'企业',name:'企业系统',description:'开通服务并触发发货通知',kind:'application',x:88,y:145},
  {id:'CPaaS',name:'WhatsApp BSP',description:'受企业授权管理业务资产并发送消息',kind:'platform',x:258,y:343},
  {id:'Meta',name:'WhatsApp',description:'负责授权、注册、审核与消息投递',kind:'gateway',badge:'chat',x:511,y:317},
  {id:'用户',name:'WhatsApp App',description:'英国买家收取发货通知',kind:'mobile',badge:'chat',x:696,y:149},
]
export const stages: Stage[] = [
  {title:'企业接入',label:'企业资料 · BSP 开户',text:'企业向 CPaaS 申请 WhatsApp 服务。BSP 负责接入和发送，Meta 管理 WhatsApp 业务资产。'},
  {title:'嵌入式注册',label:'Meta 授权 · BM · WABA',text:'企业管理员在 CPaaS 控制台打开 Meta 授权页面，选择企业业务组合和 WhatsApp 企业账户（WABA），授权 BSP 管理指定资产。'},
  {title:'Sender 注册',label:'业务号码 · 验证 · 绑定',text:'Sender 在这里指企业发送身份。企业验证业务号码，BSP 使用 Meta 分配的号码 ID 调用发送接口。'},
  {title:'消息模板审核',label:'Utility · 发货通知',text:'企业用订单号作为模板变量。Meta 审核的是模板，实际订单号在发送时填入。'},
  {title:'企业提交消息',label:'用户授权 · 客服窗口 · 模板',text:'买家下单时同意接收物流通知。距离买家上次发消息已超过 24 小时，企业用已绑定的 Sender 发送已审核的英文模板，将订单号 9527 填入变量。'},
  {title:'WhatsApp 投递',label:'Cloud API · 用户收信',text:'BSP 调用 Meta 接口，记录消息编号。WhatsApp 经互联网把发货通知投递到买家的 App。'},
  {title:'状态报告回传',label:'sent · delivered · read',text:'Meta 通过 Webhook 通知 BSP，BSP 再通知企业。本例买家开启已读回执，实际通知可能延迟或乱序。'},
]

type Fields = NonNullable<Interaction['fields']>
function step(stage:number,layer:string,from:number,to:number,name:string,title:string,summary:string,fields:Fields=[],durationMs=2200):Interaction {
  return {stage,layer,from,to,name,title,summary,fields,durationMs,temporaryLink:(from===0 && to===2)||(from===2 && to===0),status:title,packetKind:'message'}
}
const chat = {sender:'Example Store',body:'Your order #9527 has shipped.'}
const ids:Fields = [['message_id','MSG10001','平台编号'],['wamid','wamid.ABC123','Meta 消息编号']]
function report(status:'sent'|'delivered'|'read',label:string):Interaction[] {
  return [
    step(6,'Webhook',2,1,status,'Meta 回传'+label,'CPaaS 依据 wamid 找到对应的企业请求。',[['id','wamid.ABC123','Meta 消息编号'],['status',status,label]]),
    {...step(6,'Webhook',1,0,status,'通知企业'+label,'企业通过平台编号更新订单 #9527 的通知状态。',[['message_id','MSG10001','平台编号'],['status',status,label]]),messageState:label,receipt:status},
  ]
}
export const events:Interaction[] = [
  step(0,'配置',0,1,'企业资料','申请开通服务','企业提交主体资料、网站和订单通知用途。'),
  step(0,'配置',1,0,'BSP 开户','开通服务','CPaaS 完成客户审核，开放 Meta 接入入口。'),
  step(1,'配置',0,1,'Embedded Signup','启动嵌入式注册','企业管理员在控制台点击接入 WhatsApp。'),
  step(1,'配置',1,0,'Meta 登录','打开授权入口','CPaaS 控制台打开 Meta 的嵌入式注册页面，后续操作由企业管理员完成。'),
  step(1,'配置',0,2,'Business Portfolio','选择企业业务组合','管理员在 Meta 登录并选择或创建业务组合（原 BM）。'),
  step(1,'配置',0,2,'WABA','选择 WhatsApp 账户','企业选择或创建 WhatsApp 企业账户，用于管理号码和模板。'),
  step(1,'配置',0,2,'WABA 授权','授权 BSP','企业同意 CPaaS 管理指定业务号码、消息模板及消息发送。'),
  step(2,'配置',0,2,'Example Store','添加业务号码','企业填写显示名称和业务号码。',[['display_name',chat.sender,'企业显示名称'],['phone','+447700900100','示例业务号码']]),
  step(2,'配置',2,0,'短信或语音验证','验证号码归属','Meta 向企业控制的业务号码发送验证码。'),
  step(2,'配置',0,2,'号码验证','提交验证码','管理员在 Meta 页面完成验证，验证码无需交给 BSP。'),
  step(2,'配置',2,1,'Phone Number ID','返回授权结果','注册流程完成后，BSP 获得授权并关联企业资产。',[['WABA ID','100000001','企业账户'],['Phone Number ID','10001','发送号码标识']]),
  step(2,'API',1,2,'register','注册 Sender','BSP 将已验证的企业号码注册到 Cloud API 并配置两步验证。'),
  {...step(2,'API',2,1,'注册成功','Sender 注册成功','Meta 确认该号码已注册到 Cloud API。'),packetKind:'response'},
  step(2,'配置',1,2,'subscribed_apps','订阅消息事件','BSP 将应用订阅到该 WABA，以便通过 Webhook 接收用户消息和发送状态。'),
  step(2,'配置',1,0,'Example Store','Sender 已绑定','企业可以在 CPaaS 中使用这个发送身份。'),
  step(3,'配置',0,1,'order_shipped','创建发货模板','企业选择实用通知模板，预留一个订单号变量。',[['category','UTILITY','实用通知'],['body','Your order #{{1}} has shipped.','订单号待填入']]),
  step(3,'API',1,2,'message_templates','提交 Meta 审核','BSP 向该企业的 WABA 提交英文模板和示例内容。'),
  step(3,'配置',2,1,'APPROVED','模板审核通过','Meta 批准该英文发货通知模板。'),
  step(3,'配置',1,0,'order_shipped','通知模板可用','企业可使用这份模板发送对应的订单更新。'),
  step(4,'API',0,1,'POST /whatsapp/send','订单 #9527 发货','企业提交买家号码、模板名称和订单号。',[['to','+447700900123','英国买家'],['template','order_shipped','模板名称'],['order','9527','模板变量']]),
  step(4,'API',1,0,'MSG10001','平台受理请求','企业保存平台消息编号，等待后续状态更新。'),
  step(5,'API',1,2,'POST /10001/messages','提交模板消息','路径中的 10001 标识发送号码，to 指定买家。',[['to','447700900123','收件人'],['type','template','模板消息'],['template.name','order_shipped','模板名称'],['language.code','en','英文'],['parameter','9527','订单号']]),
  {...step(5,'API',2,1,'wamid.ABC123','Meta 已受理','平台关联两个消息编号，此时仍需等待送达回执。',ids),packetKind:'response',messageState:'Meta 已受理'},
  {...step(5,'事件',2,3,'WhatsApp','手机收到通知','买家的 WhatsApp 收到来自 Example Store 的订单通知。',[['body',chat.body,'发货通知']],3900),chat},
  ...report('sent','已发送'),
  ...report('delivered','已送达'),
  {...step(6,'事件',3,2,'打开会话','买家阅读通知','买家打开会话，本例允许回传已读状态。',[],3100),chat:{...chat,read:true}},
  ...report('read','已读'),
]
export const scene = {title:'订单发货通知',actors,events}
