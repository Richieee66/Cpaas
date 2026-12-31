import type { Actor, Interaction, Stage } from '../../engine/types'

export const spec='https://docs.aws.amazon.com/ses/latest/dg/send-email-authentication-dkim-easy-managing.html'
const domain='mail.example.com'
const sender='notice@'+domain
const recipient='bob@example.org'
const subject='Your order #9527 has shipped'
const messageId='MAIL-10001'
export const lesson={
  entities: [
    ['CPaaS · 邮件业务平台', '登记发信域名，提供配置记录，接收企业的发送请求并回传结果。'],
    ['Amazon SES · 发件服务', '验证发信域名，为邮件签名并投递到收件服务器。'],
    ['DNS · 域名服务', '提供发件域的签名验证记录和收件域的邮件路由信息。'],
    ['MX · 收件服务器', '接收 Amazon SES 投递的邮件，检查签名并安排入箱。'],
  ] as const,
  glossary: [
    ['DKIM · 域名密钥识别邮件', '发件服务用私钥签名，收件方通过 DNS 找到公钥，核验签名覆盖的内容。'],
    ['CNAME · 别名记录', '本例将企业域名下的三个 DKIM 记录名分别指向发件服务提供的目标域名。'],
    ['MX 记录', '指出哪些服务器负责接收该域名的邮件。'],
    ['SMTP · 简单邮件传输协议', '发件服务通过它把邮件交给收件服务器。'],
    ['IMAP · 互联网消息访问协议', '收件人的客户端通过它同步服务器上的邮件。'],
  ] as const,
  title:'邮件发送', protocols:'HTTPS · DNS · SMTP · IMAP · Webhook',
  englishName: 'Email Delivery',
  overview: '企业通过邮件平台验证发信域名，提交邮件并跟踪收件服务器的接收结果。',
  demo: '企业为已有域名配置三条 DKIM 记录，通过 Amazon SES 发送订单通知。观察收件服务器接收邮件、用户邮箱同步及企业收到投递回执的过程。',
  facts:[['发件人',sender],['收件人',recipient],['主题',subject],['通道','Amazon SES']] as const,
  layers:['配置','DNS','HTTPS','SMTP','IMAP','Webhook'].map(id=>({id})),
}
export const stages:Stage[]=[
  {title:'添加发信域名',label:'分配 SES 通道，获取 DKIM 记录',text:'企业在 CPaaS 添加 mail.example.com。平台在分配的 SES 通道创建发信身份，将三条 CNAME 记录一次返回企业。'},
  {title:'配置与验证域名',label:'发布三条 CNAME，验证域名',text:'企业把三条记录一起写入域名的 DNS 配置。SES 异步检查记录，验证通过后可为这个域名签名。域名所有权和收信地址保持不变。',facts:[['记录','3 × CNAME'],['TTL','300 秒（示例）']]},
  {title:'提交邮件',label:'企业发送订单发货通知',text:'企业提交发件人、收件人、主题和正文。平台返回消息编号，供后续查询和回执关联。',facts:[['订单','#9527'],['发件人',sender],['收件人',recipient]]},
  {title:'邮件处理与路由',label:'签名并查找收件服务器',text:'平台检查请求并交给 SES。SES 为邮件添加 DKIM 签名，根据收件地址中的 example.org 查询 MX 记录，再解析目标主机的 IP 地址。'},
  {title:'邮件投递',label:'SMTP 投递与用户收信',text:'收件服务器利用发件域的 DNS 记录验证签名，接受邮件后返回 250。用户的邮箱应用通过已有的 IMAP 连接同步新邮件。',facts:[['服务器间投递','SMTP · STARTTLS'],['用户端同步','IMAP · IDLE / FETCH']]},
  {title:'投递状态回执',label:'将投递结果回传企业',text:'收件服务器接受邮件时，投递结果就已确定。回执和用户邮箱同步可以独立进行。平台用消息编号将投递事件关联到原请求，再通知企业。'},
]
export const outro:Stage={title:'企业已收到投递回执',label:'MAIL-10001 · Delivered',text:'示例中用户邮箱已同步发货通知。Delivered 确认收件服务器已接受邮件，无法据此判断用户是否打开邮件。'}
const actors:Actor[]=[
  {id:'企业',name:'企业系统',description:'管理域名、提交邮件、接收回执',kind:'application',x:86,y:244},
  {id:'CPaaS',name:'邮件业务平台',description:'分配通道并跟踪消息',kind:'platform',x:261,y:346},
  {id:'DNS',name:'域名服务',description:'发布和查询域名记录',kind:'database',labelAbove:true,x:264,y:119},
  {id:'SES',name:'Amazon SES',description:'域名验证、签名和投递',kind:'gateway',mailRole:'outgoing',x:441,y:242},
  {id:'MX',name:'收件服务器',description:'验证并存储邮件',kind:'platform',mailRole:'incoming',x:635,y:157},
  {id:'Inbox',name:'用户邮箱',description:'同步用户收件箱',kind:'inbox',x:688,y:360},
]
const [enterprise,platform,dns,ses,mx,app]=actors.map((_,i)=>i)
const records:NonNullable<Interaction['fields']>=['a','b','c'].map(letter=>{
  const token=letter.repeat(32)
  return [token+'._domainkey.'+domain,token+'.dkim.amazonses.com','CNAME · TTL 300 秒 · 示例记录']
})
function step(stage:number,from:number,to:number,layer:string,name:string,title:string,detail:string,summary:string,extra:Partial<Interaction>={}):Interaction {
  return {stage,from,to,layer,name,title,summary,status:title,packetKind:from>to?'response':'request',
    durationMs:detail.includes('\n')?2950:2100,annotation:{label:title,detail,showField:false},
    fields:[[name,detail,summary]],...extra}
}
const reply={message_id:messageId,recipient,status:'delivered',smtp_code:250}
export const events:Interaction[]=[
  step(0,enterprise,platform,'配置','添加发信域名','登记企业发信域名',domain,'企业选择用于发送通知的子域名。'),
  step(0,platform,ses,'配置','CreateEmailIdentity','创建 SES 发信身份',domain,'平台分配 SES 通道并为企业登记发信身份。'),
  step(0,ses,platform,'配置','DKIM Tokens','返回 DKIM 配置参数','Easy DKIM · 3 tokens','SES 返回三个标识，平台生成对应的 DNS 配置清单。'),
  step(0,platform,enterprise,'配置','DNS 配置清单','获取域名配置清单',domain+'\nDKIM · 3 × CNAME','点击报文内容可查看三条完整示例记录。',{fields:records}),
  step(1,enterprise,dns,'配置','DKIM · 3 × CNAME','配置 DKIM 记录',domain+'\n3 × CNAME · TTL 300 s\n→ ….dkim.amazonses.com','在 DNS 服务商处保存三条记录。每条记录有独立的名称和目标。',{fields:records,durationMs:3800}),
  step(1,ses,dns,'DNS','CNAME 查询','检查域名配置','3 × selector._domainkey','SES 异步查询三条记录。实际 DNS 生效可能需要等待。'),
  step(1,dns,ses,'DNS','CNAME × 3','返回解析结果','3 / 3 · 记录匹配','SES 检查三个目标是否与该身份匹配。',{fields:records}),
  step(1,ses,platform,'配置','DKIM SUCCESS','同步验证结果','DKIM · SUCCESS','平台获取 SES 的域名验证状态。'),
  step(1,platform,enterprise,'配置','Verified','发信域名已验证','✓ '+domain,'企业可以使用已配置好的发件人提交邮件。',{status:'✓ 发信域名已验证'}),
  step(2,enterprise,platform,'HTTPS','POST /email/send','提交发货通知','From: '+sender+'\nTo: '+recipient+'\nOrder #9527','企业向平台提交一封订单发货通知。',{json:JSON.stringify({from:sender,to:recipient,subject,body:'Your package is on its way.'},null,2)}),
  step(2,platform,enterprise,'HTTPS','202 Accepted','平台已受理','message_id: '+messageId,'平台接受请求并分配消息编号。',{messageState:'平台已受理'}),
  step(3,platform,ses,'HTTPS','SendEmail','校验后提交至 SES','✓ 鉴权 · 域名 · 地址 · 风控','平台校验通过后将请求交给发信通道。'),
  step(3,ses,platform,'HTTPS','MessageId','关联通道消息编号','SES-9527 ↔ '+messageId,'平台保存两个编号的对应关系，用于匹配投递事件。'),
  step(3,ses,dns,'DNS','MX? example.org','签名后查询收件域','✓ DKIM 已签名\nMX? example.org','SES 为邮件签名，再根据收件域查找邮件交换服务器。DNS 查询只携带域名。',{fields:[['QNAME','example.org','收件域名'],['QTYPE','MX','邮件交换记录']]}),
  step(3,dns,ses,'DNS','MX 10 mx.example.org','返回收件主机名称','10 mx.example.org','优先值为 10 的邮件服务器负责接收邮件。'),
  step(3,ses,dns,'DNS','A? mx.example.org','查询主机地址','A? mx.example.org','将主机名解析为 IPv4 地址。'),
  step(3,dns,ses,'DNS','A 198.51.100.25','获得投递地址','198.51.100.25','SES 准备连接目标服务器的 25 端口。'),
  step(4,ses,mx,'SMTP','TCP :25 · EHLO','连接收件服务器','EHLO · SMTP :25','建立 TCP 连接，收到服务端问候后查询扩展能力。'),
  step(4,mx,ses,'SMTP','250-STARTTLS','声明支持加密','250-STARTTLS','收件服务器支持在当前连接上升级 TLS。'),
  step(4,ses,mx,'SMTP','STARTTLS','请求加密连接','STARTTLS','请求使用 TLS 传输邮件。'),
  step(4,mx,ses,'SMTP','220 Ready','同意升级连接','220 Ready to start TLS','双方随后完成 TLS 握手。'),
  step(4,ses,mx,'SMTP','EHLO','加密后重新问候','EHLO ses.example','TLS 握手完成后，SES 重新查询收件服务器支持的扩展。'),
  step(4,mx,ses,'SMTP','250 PIPELINING','确认支持流水线','250-mx.example.org\n250 PIPELINING','收件服务器允许 SES 连续发送多条命令，再依次读取应答。'),
  step(4,ses,mx,'SMTP','MAIL FROM · RCPT TO · DATA','提交邮件信封','MAIL FROM:<bounce@ses.example>\nRCPT TO:<'+recipient+'>\nDATA','SES 连续提交信封发件人、收件人和传送正文的请求。'),
  step(4,mx,ses,'SMTP','250 · 250 · 354','允许传送正文','250 OK\n250 OK\n354 End data with <CRLF>.<CRLF>','前两个应答确认信封地址，354 表示可以开始传送邮件内容。'),
  step(4,ses,mx,'SMTP','MESSAGE · DKIM-Signature','发送已签名邮件','DKIM: '+domain+'\n'+subject,'签名中的域名和选择器用于查找验证公钥。'),
  step(4,mx,dns,'DNS','DKIM / SPF / DMARC','查询发信验证记录','DKIM · SPF · DMARC','收件方查询 DKIM 公钥、信封发件域的 SPF 和发件域策略。这里合并演示各项查询。'),
  step(4,dns,mx,'DNS','TXT · DKIM 公钥及策略','返回公钥和策略','DKIM key · SPF · DMARC','收件方用公钥验证邮件签名，并检查发件人身份是否对齐。'),
  step(4,mx,ses,'SMTP','250 2.0.0 OK','收件服务器接受邮件','✓ DKIM PASS\n250 2.0.0 OK','本例验证通过，收件服务器接受邮件。此时即可生成投递事件。',{messageState:'收件服务器已接受'}),
  step(4,mx,app,'IMAP','* 3 EXISTS','通知用户有新邮件','* 3 EXISTS','邮件进入收件箱，服务器通过已有的 IDLE 会话通知客户端。'),
  step(4,app,mx,'IMAP','DONE · FETCH 3 BODY.PEEK[]','请求同步新邮件','FETCH 3 BODY.PEEK[]','客户端结束 IDLE，收到确认后获取邮件，保留未读状态。'),
  step(4,mx,app,'IMAP','FETCH · Order #9527','邮箱收到发货通知',sender+'\n'+subject,'邮件已同步到用户的邮箱应用。',{inbox:{sender,subject},durationMs:3600}),
  step(5,ses,platform,'Webhook','Delivery · SES-9527','回传投递事件','SES-9527 · Delivered','SES 根据 SMTP 250 生成投递事件，经已配置的事件通道传回平台，无需等待用户同步。'),
  step(5,platform,enterprise,'Webhook','POST /callback','通知企业投递成功',messageId+'\nstatus: delivered','平台关联原始请求，将投递状态推送至企业回调地址。',{json:JSON.stringify(reply,null,2)}),
  step(5,enterprise,platform,'HTTPS','200 OK','企业确认收到回执','200 OK · '+messageId,'企业已记录投递结果，并确认接收回调。',{durationMs:3300,messageState:'回执已确认'}),
]
export const scene={title:'订单发货通知',actors,events}
