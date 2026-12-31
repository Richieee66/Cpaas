import type { Actor, Interaction, Stage } from '../../engine/types'

export const spec='https://developers.google.com/business-communications/rcs-business-messaging/guides/build/messages/send'
export const lesson={
  entities: [
    ['CPaaS 平台', '校验企业请求，查询号码能力，选择通道并关联回执。'],
    ['RBM · RCS 商业消息平台', '接收企业消息并安排投递，可由 Google Jibe 或运营商提供。'],
    ['NNI GW · 互通网关', '目的运营商接收其他网络消息的入口，把消息转交本地消息中心。'],
    ['5GMC · 5G 消息中心', '本例中负责处理和分发消息，经运营商网络送到终端。'],
    ['RCS Client · 终端消息应用', '在手机上接收富媒体消息并反馈送达、阅读等状态。'],
  ] as const,
  glossary: [
    ['Agent · 企业消息账号', '代表企业发送 RCS 消息，用户可据此识别品牌。'],
    ['能力查询', '发送前确认目标号码能否接收所需的 RCS 消息。'],
    ['SMS 回落', '当号码不支持 RCS 时，按企业配置将内容转成纯文本短信。'],
    ['IMDN · 即时消息处置通知', '终端反馈消息是否送达或已读，供平台更新投递进度。'],
  ] as const,
  title:'富媒体消息', protocols:'HTTPS · SIP · IMDN',
  englishName: 'Rich Communication Services',
  chineseName: '富媒体通信服务',
  overview: '企业通过 RBM 平台向支持 RCS 的终端发送富媒体消息，并接收投递和用户互动反馈。',
  demo: '对比两个号码的能力查询结果。号码 B 仅展示短信回落提示，号码 A 通过跨网互通和 5GMC 接收订单卡片，随后回传送达、已读和点击反馈。',
  facts:[['方向','A2P · 企业主动下发'],['接入方式','HTTPS API'],['投递通道','RCS']] as const,
  layers:['HTTPS','能力查询','路由','RBM','SIP','IMDN','Webhook'].map(id=>({id})),
}
export const stages:Stage[]=[
  {title:'提交消息',label:'企业发起富媒体消息请求',text:'企业通过 API 提交收件号码、Agent 和订单卡片。CPaaS 检查账号权限、参数和余额，再检查黑名单、频率和内容。'},
  {title:'能力查询',label:'对比号码 A 和号码 B',text:'号码 A 是本次订单的收件人，支持 RCS。随后用号码 B 对比不支持 RCS 时的处理，仅展示短信回落决策，不实际发送。'},
  {title:'智能路由',label:'回到号码 A，继续 RCS 下发',text:'CPaaS 根据目的地、运营商、成本和质量选择可用通道。本次终端支持所需功能，选用 RCS。若不支持，可按企业配置回落到 SMS。'},
  {title:'平台受理',label:'向 RBM 平台提交卡片',text:'CPaaS 通过 RBM API 提交消息。RBM 可由 Google Jibe 或运营商提供。运营商自有平台也可以直连消息中心。平台受理后仍需等待终端送达事件。'},
  {title:'网络投递',label:'跨网互通与消息中心投递',text:'本例选择跨网下发。短卡片描述经网间接口（NNI）进入目的网互通网关，再由 5G 消息中心（5GMC）经 IMS 投递。这里用 SIP MESSAGE 承载，媒体文件可另走 HTTPS。会话模式可使用 SIP 建立会话、MSRP 传输内容。'},
  {title:'用户交互',label:'回传送达、阅读和点击事件',text:'终端通过 IMDN 报告送达与显示状态。本例中用户随后打开会话并点击“查看物流”。阅读与点击取决于用户操作和终端支持，回调可能独立到达。'},
  {title:'状态回执',label:'向企业回调按钮交互结果',text:'CPaaS 关联原始消息编号，把按钮回传数据映射为点击事件。企业确认接收后，可在报表中查询本次发送记录和计费结果。'},
]
export const outro:Stage={title:'企业已收到回执',label:'MSG-10001 · 订单 #9527',text:'本次 RCS 通知已送达，用户已读并点击了“查看物流”。点击仅表示触发了按钮，无法证明物流页面已成功加载。'}
const actors:Actor[]=[
  {id:'Enterprise',name:'企业客户',kind:'application',x:78,y:335,description:'发起订单通知并接收事件回调'},
  {id:'CPaaS',name:'CPaaS 平台',kind:'platform',x:219,y:201,description:'请求校验、路由选择和回执关联'},
  {id:'RBM',name:'RBM 平台',kind:'gateway',x:390,y:278,description:'Google Jibe 或运营商自有平台'},
  {id:'NNI GW',name:'互通网关',kind:'gateway',x:546,y:365,description:'目的运营商的跨网接入点'},
  {id:'5GMC',name:'5G 消息中心',kind:'platform',x:701,y:241,description:'目的网消息处理与投递，合并展示 IMS 接入'},
  {id:'RCS Client',name:'终端用户',kind:'mobile',x:561,y:73,description:'支持 RCS 的消息应用'},
]
const enterprise=0, platform=1, rbm=2, gateway=3, center=4, user=5
const id='MSG-10001'
const number='号码 A'
function step(stage:number,from:number,to:number,layer:string,name:string,title:string,detail:string,summary:string,extra:Partial<Interaction>={}):Interaction {
  return {stage,from,to,layer,name,title,summary,status:title,annotation:{label:name,detail,showField:false},
    protocol:layer==='路由'?'内部决策':layer==='IMDN'?'SIP / IMDN':layer==='SIP'?'SIP':'HTTPS',
    packetKind:from>to?'response':'request',durationMs:2200,
    fields:[['交互',name,title],['数据',detail,summary],['订单','#9527','本次发货通知']],...extra}
}
function feedback(code:string,label:string,detail:string,action=false):Interaction[]{
  const callback=action?'Clicked':code==='READ'?'Seen':'Delivered'
  return [
    ...[[user,center],[center,gateway],[gateway,rbm]].map(([from,to],i)=>{
      const body=action?detail:code==='READ'?'displayed':'delivered'
      const title=['终端上报','消息中心转交','互通网关回传'][i]+label+'事件'
      return step(5,from,to,action?'SIP':'IMDN',action?'SIP MESSAGE':'IMDN',title,body,
        action?'终端回传按钮的预设值，点击不属于已读回执。':'本例用 SIP MESSAGE 携带 IMDN 通知，关联原消息 RCS-9527。',
        {durationMs:1850,...(i===0 && (action||code==='READ')?{note:{actor:user,text:label,atStart:true}}:{})})
    }),
    step(action?6:5,rbm,platform,'Webhook',action?'postbackData':code,'平台接收'+label+'事件',detail,'CPaaS 将 RBM 事件关联到 '+id+'。'),
    step(action?6:5,platform,enterprise,'Webhook','POST /webhook','通知企业'+label,callback+' · '+id,'企业收到平台归一化后的事件。',{json:JSON.stringify({messageId:id,event:callback,...(action?{postbackData:detail}:{})},null,2)}),
    step(action?6:5,enterprise,platform,'HTTPS','200 OK','企业确认'+label+'回执',callback,'企业确认接收此次回调。'),
  ]
}
export const events:Interaction[]=[
  step(0,enterprise,platform,'HTTPS','POST /messages','提交订单通知','Rich Card · #9527','企业使用已上线的 Agent 发起下发。',{afterNotes:{actor:platform,intervalMs:780,labels:['账号鉴权通过','参数校验通过','余额充足','黑名单及频控通过','内容审核通过']},json:JSON.stringify({agent:'Example Store',to:number,type:'richCard',order:'9527'},null,2)}),
  step(0,platform,enterprise,'HTTPS','202 Accepted','返回平台消息编号',id,'CPaaS 已接收请求，可按消息编号查询结果。'),
  step(1,platform,rbm,'能力查询','Capability Check','查询号码 A 的能力',number,'查询订单收件人是否支持 RCS。'),
  step(1,rbm,platform,'能力查询','Capabilities','号码 A 支持 RCS','A · Supported','号码 A 可以继续使用 RCS。',{afterNotes:{actor:platform,labels:['支持 RCS'],intervalMs:1050}}),
  step(1,platform,rbm,'能力查询','Capability Check','对比查询号码 B','号码 B · 回落示例','另一个号码用于演示短信回落，不改变订单收件人。'),
  step(1,rbm,platform,'能力查询','Capabilities','号码 B 不支持 RCS','B · Unsupported','按示例策略启用 SMS 回落，将通知转为纯文本。此处停止演示号码 B，不下发短信。',{afterNotes:{actor:platform,labels:['不支持 RCS','启用 SMS 回落','转为纯文本短信'],intervalMs:1050}}),
  step(2,platform,platform,'路由','RCS','回到号码 A，选用 RCS','号码 A','继续处理原订单，收件人仍为号码 A。',{note:{actor:platform,text:'号码 A · RCS',atStart:true},durationMs:2300,status:'号码 A · RCS 下发'}),
  step(3,platform,rbm,'RBM','agentMessages.create','向号码 A 提交 RBM 消息','A · #9527','卡片包含图片、订单摘要和查看物流按钮。'),
  step(3,rbm,platform,'RBM','200 OK','关联通道消息编号','RCS-9527','平台记录 MSG-10001 与 RCS-9527 的对应关系。'),
  step(4,rbm,gateway,'SIP','SIP MESSAGE','通过 NNI 进入目的网','NNI · RCS-9527','源网经互联接口将独立消息交给目的网互通网关。NNI 是网络边界接口。'),
  step(4,gateway,center,'SIP','SIP MESSAGE','转交 5G 消息中心','RCS-9527','网关将消息路由到目的运营商的消息中心，由其处理投递。'),
  step(4,center,user,'SIP','SIP MESSAGE','经 IMS 送达终端','Rich Card · #9527','本例的短卡片包含媒体引用，图像文件不在信令中传送。',{note:{actor:user,text:'已送达'}}),
  ...feedback('DELIVERED','已送达','RCS-9527'),
  ...feedback('READ','已读','RCS-9527'),
  ...feedback('Suggested Action','已点击','VIEW_TRACKING',true),
]
export const scene={title:'订单发货通知',actors,events,regions:[{label:'目的运营商网络 · MNO',x:468,y:180,width:311,height:300}]}
