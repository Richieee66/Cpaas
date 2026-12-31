import type { Actor, Interaction, Stage } from '../../engine/types'

export const spec = 'https://www.kannel.org/~tolj/specs/CMPP2/CMPP-2.0.pdf'
const mobile = '138****1234'
const service = '106XXXX9527'
const content = '【云速物流】您的快递已到达幸福小区驿站，取件码为8526，请及时领取。如需送货上门请回复1。'
const id = '14494836055766925313'      // 12 月 18 日 10:00:02
const report = '14494853098197155842'  // 12 月 18 日 10:01:00
const reply = '14494861344534364163'   // 12 月 18 日 10:01:30
export const lesson = {
  entities: [
    ['SP · 服务提供方', '本例由 CPaaS 短信平台接收企业请求，向中国移动网关提交短信。'],
    ['ISMG · 移动短信网关', '中国移动用它验证接入方，向短信中心转交短信，并把回执和用户回复送回平台。'],
    ['SMSC · 短信中心', '存储短信，安排向手机投递，并反馈投递结果。'],
  ] as const,
  glossary: [
    ['MT · 下行短信', '企业经平台向用户手机发送的取件通知。'],
    ['MO · 上行短信', '用户从手机回复的短信，经运营商送回企业。'],
    ['扩展码', '服务号码末尾分配给企业的号码段，本例用 9527 识别取件通知所属企业。'],
  ] as const,
  title:'中国移动',
  protocols:'HTTPS → CMPP 2.0',
  englishName: 'China Mobile Peer to Peer',
  chineseName: '中国移动点对点协议',
  overview: '短信平台通过 CMPP 接入中国移动网关，提交下行短信，接收投递报告和用户回复。',
  demo: '平台通过 CMPP 2.0 发送取件码 8526，收到送达报告后，再将用户回复的「1」转交企业。',
  facts:[['接入协议','CMPP 2.0 / TCP'],['业务号码',service],['平台编号','SMS-0001']] as const,
  layers:['TCP','HTTPS','CMPP','投递'].map(id => ({id})),
}
export const mapping = [
  ['mobile','Dest_terminal_Id',mobile],
  ['content','Msg_Content',content],
  ['通道配置','Src_Id',service],
  ['需要回执','Registered_Delivery','1'],
]
const actors: Actor[] = [
  {id:'企业',name:'云速物流',description:'发送取件码，处理送货需求',kind:'application',x:82,y:300},
  {id:'CPaaS',name:'短信平台',description:'管理接入连接和消息关联',kind:'platform',x:225,y:155},
  {id:'ISMG',name:'移动短信网关',description:'认证平台，接收提交和转发回执',kind:'gateway',x:395,y:295},
  {id:'SMSC',name:'短信中心',description:'存储并转发短信',kind:'database',x:550,y:150},
  {id:'用户',name:'移动用户',description:'接收取件码并回复',kind:'user',x:700,y:310},
]
export const stages: Stage[] = [
  {title:'建立连接',label:'TCP 握手与 CONNECT',text:'平台先与移动网关建立 TCP 连接。三次握手让双方可以可靠传输字节，网关还需要确认接入方是谁。\n平台发送 CONNECT，网关核对企业代码、认证信息和协议版本。登录成功后，多条短信可以共用这条连接。'},
  {title:'提交短信',label:'MT · CMPP_SUBMIT',text:'物流系统提交一条取件通知。平台先返回 SMS-0001，随后通过已登录的连接把短信提交给移动网关。\n对照请求与应答：两者的 Sequence_Id 都是 1024。网关受理时另给一个 Msg_Id，稍后靠它认出原短信。'},
  {title:'短信投递',label:'ISMG → SMSC → 用户',text:'网关把短信交给短信中心。短信中心负责存储和转发，用户暂时离线时，可按有效期和重试策略再次尝试。\n本例手机成功接收通知。此时短信平台仍在等待运营商的状态报告。终端接收确认也无法说明用户是否读过短信。'},
  {title:'状态报告',label:'DLR · DELIVER 标志为 1',text:'网关发来 CMPP_DELIVER。标志值为 1，平台按状态报告解析 Msg_Content，用其中的原 Msg_Id 找到 SMS-0001，再向物流系统通知送达。\n外层 Msg_Id 标识本次报告，平台在 DELIVER_RESP 中回填它。打开报文对照这两个编号。'},
  {title:'用户上行',label:'MO · DELIVER 标志为 0',text:'用户向原服务号码回复「1」。这次网关仍发 CMPP_DELIVER，但标志值为 0，Msg_Content 装的是回复正文。\n平台按目标服务号码及绑定关系找到云速物流。物流系统结合用户号码和待领取包裹，将「1」解释为送货上门。'},
  {title:'连接维护',label:'心跳与会话释放',text:'连接空闲时，平台发送 ACTIVE_TEST，收到应答说明对端仍可响应。正常业务会继续复用连接。\n这里把时间推进到计划停机，演示 TERMINATE 和应答。每发完一条短信都无需重新登录。',glossary:[['心跳超时','按通道约定检测连接，必要时重新建立 TCP 连接并登录。']]},
]
type Fields = NonNullable<Interaction['fields']>
function step(stage:number,layer:Interaction['layer'],from:number,to:number,name:string,title:string,summary:string,status:string,fields:Fields = [],response=false): Interaction {
  return {stage,layer,from,to,name,title,summary,status,fields,packetKind:response?'response':'message',
    durationMs:2200}
}
const commands = {CONNECT:1, TERMINATE:2, SUBMIT:4, DELIVER:5, ACTIVE_TEST:8}
function packet(stage:number,cmd:keyof typeof commands,seq:number,response:boolean,title:string,summary:string,status:string,fields:Fields=[]): Interaction {
  const from = (cmd === 'DELIVER') !== response ? 2 : 1
  const name = 'CMPP_'+cmd+(response?'_RESP':'')
  const command = '0x'+(commands[cmd]+(response?0x80000000:0)).toString(16).padStart(8,'0')
  return {...step(stage,'CMPP',from,3-from,name,title,summary,status,[
    ['Command_Id',command,name],['Sequence_Id',String(seq),'应答沿用请求的序列号'],...fields
  ],response),seq,command,annotation:{label:title,detail:name.slice(5)}}
}
function confirm(stage:number,seq:number,msg:string,status:string) {
  return packet(stage,'DELIVER',seq,true,'确认接收','平台将外层 Msg_Id 原样回填，网关据此确认本次推送已被接收。',status,[['Msg_Id',msg,'本次 DELIVER 的编号'],['Result','0','接收成功']])
}
const json = (value:object) => JSON.stringify(value,null,2)
export const events: Interaction[] = [
  step(0,'TCP',1,2,'SYN','请求建立连接','平台向移动网关发起 TCP 连接，开始同步初始序列号。','正在握手'),
  step(0,'TCP',2,1,'SYN + ACK','网关确认请求','网关确认平台的 SYN，同时发出自己的 SYN。','等待确认',[],true),
  step(0,'TCP',1,2,'ACK','完成握手','平台确认网关的 SYN。双方可以开始交换 CMPP 报文。','TCP 已连接'),
  packet(0,'CONNECT',1023,false,'登录移动网关','平台提交接入标识和认证信息，申请以 CMPP 2.0 通信。','正在认证',[['Source_Addr','901001','六位接入代码示例'],['AuthenticatorSource','已省略','16 字节认证信息'],['Version','0x20','CMPP 2.0'],['Timestamp','1218100000','月日时分秒']]),
  packet(0,'CONNECT',1023,true,'登录成功','网关允许平台在本连接上收发短信。','CMPP 已登录',[['Status','0','认证成功'],['Version','0x20','协议版本']]),
  {...step(1,'HTTPS',0,1,'POST /sms','提交通知','云速物流提交用户号码和取件通知，平台校验企业身份并选择移动通道。','收到企业请求'),json:json({mobile,content})},
  {...step(1,'HTTPS',1,0,'202 Accepted','返回平台编号','企业可以用 SMS-0001 跟踪进度。这一步只代表平台已经接单。','平台已受理',[],true),json:json({message_id:'SMS-0001'}),messageState:'平台已受理'},
  packet(1,'SUBMIT',1024,false,'下发取件码','平台通过已有连接发送短信，并要求网关返回最终状态。','等待网关应答',[['Registered_Delivery','1','要求状态报告'],['Service_Id','LOGISTICS','业务代码'],['Src_Id',service,'用户看到的服务号码'],['Dest_terminal_Id',mobile,'目标用户'],['Msg_Fmt','8','UCS2 编码'],['Msg_Length',String(content.length*2),'正文字节数'],['Msg_Content',content,'短信正文']]),
  {...packet(1,'SUBMIT',1024,true,'网关受理','网关返回 Msg_Id。平台将它与 SMS-0001 关联，等待投递结果。','网关已受理',[['Result','0','提交成功'],['Msg_Id',id,'网关分配的原短信编号']]),messageState:'网关已受理',trackingDetail:'网关消息 ID · '+id},
  step(2,'投递',2,3,'转交短信','交给短信中心','网关将目的号码和短信内容交给短信中心。运营商内部链路为示意。','等待投递'),
  step(2,'投递',3,4,'取件码 8526','投递到手机','短信中心经移动网络将取件通知投递到用户设备。','设备已接收',[['发件号码',service,'回复时的目标号码'],['正文',content,'用户收到的短信']]),
  step(2,'投递',4,3,'终端确认','确认收到短信','移动网络将终端接收结果反馈给短信中心。平台此时还没拿到报告。','等待状态报告',[],true),
  step(3,'投递',3,2,'DELIVRD','返回投递结果','短信中心通知网关投递成功，网关准备向平台推送状态报告。','报告已生成'),
  {...packet(3,'DELIVER',7001,false,'推送状态报告','标志为 1。报告内的 Msg_Id 与 SUBMIT_RESP 一致，平台据此更新 SMS-0001。','短信已送达',[['Msg_Id',report,'本次报告的外层编号'],['Registered_Delivery','1','按状态报告解析'],['Msg_Content.Msg_Id',id,'原短信的网关编号'],['Stat','DELIVRD','已送达'],['Submit_time','2612181000','提交时间'],['Done_time','2612181001','完成时间'],['Dest_terminal_Id',mobile,'收信号码'],['SMSC_sequence','10086','短信中心序列号示例']]),messageState:'已送达'},
  confirm(3,7001,report,'报告已确认'),
  {...step(3,'HTTPS',1,0,'POST /status','通知物流系统','平台将投递结果转换为企业接口约定的状态，推送给云速物流。','已通知企业'),json:json({message_id:'SMS-0001',status:'DELIVRD'})},
  step(3,'HTTPS',0,1,'200 OK','企业确认回执','物流系统确认收到状态通知。','企业已确认',[],true),
  step(4,'投递',4,3,'回复 1','请求送货上门','用户向服务号码发出一条新的短信。','用户已回复',[['目标号码',service,'原下发号码'],['正文','1','送货上门']]),
  step(4,'投递',3,2,'上行短信','转交移动网关','短信中心按目标服务号码将用户来信转给网关。','上行转发中'),
  packet(4,'DELIVER',7002,false,'推送用户回复','标志为 0。平台读出正文「1」，根据 Dest_Id 的绑定关系找到物流企业。','平台收到回复',[['Msg_Id',reply,'上行短信的独立编号'],['Registered_Delivery','0','普通上行短信'],['Src_terminal_Id',mobile,'发信用户'],['Dest_Id',service,'企业服务号码'],['Msg_Content','1','用户回复的文字']]),
  confirm(4,7002,reply,'上行已确认'),
  {...step(4,'HTTPS',1,0,'POST /inbound','转发用户回复','平台将用户号码和回复内容交给绑定的企业。','已转发回复'),json:json({from:mobile,to:service,text:'1'})},
  step(4,'HTTPS',0,1,'200 OK','登记送货需求','物流系统保存送货上门请求，并确认收到上行通知。','已登记送货需求',[],true),
  packet(5,'ACTIVE_TEST',1025,false,'发送心跳','连接空闲一段时间后，平台主动探测网关是否仍能响应。','心跳检测中'),
  packet(5,'ACTIVE_TEST',1025,true,'心跳正常','网关按原序列号应答，连接可以继续承载业务。','连接正常'),
  packet(5,'TERMINATE',1026,false,'请求退出','时间推进到计划停机，平台主动结束会话。','准备断开'),
  packet(5,'TERMINATE',1026,true,'结束会话','网关确认退出，双方释放连接。后续发送前需重新建链并登录。','连接已释放'),
]
export const scene = {title:'取件通知与回复',actors,events,regions:[{label:'中国移动 · 运营商网络',x:321,y:44,width:306,height:370}]}
