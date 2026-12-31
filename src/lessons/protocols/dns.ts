import type { Actor, Interaction, Stage } from '../../engine/types'

export const spec = 'https://www.rfc-editor.org/rfc/rfc1034'
export const lesson = {
  entities: [
    ['DNS 解析器', '代客户端逐级查询域名，缓存结果并返回 IP 地址。'],
    ['根服务器', '告诉解析器应向哪些服务器查询 .com 域名。'],
    ['.com 顶级域服务器', '指出负责 example.com 的权威服务器。'],
    ['权威服务器', '维护 example.com 的域名记录，本次返回 www.example.com 的 IPv4 地址。'],
  ] as const,
  glossary: [
    ['递归查询', '客户端委托解析器查出最终结果。'],
    ['迭代查询', '解析器根据每次收到的指引，继续询问下一台服务器。'],
    ['A 记录', '把主机名映射到 IPv4 地址。'],
    ['TTL · 缓存有效期', '规定解析结果可以在缓存中保留多少秒。'],
  ] as const,
  title:'域名系统', protocols:'DNS · UDP / 53',
  englishName: 'Domain Name System',
  chineseName: '域名系统',
  overview: 'DNS 通过分层的域名服务器提供记录查询。递归解析器替客户端查找答案，并按记录的有效期缓存结果。',
  demo: '缓存未命中时，解析器通过 UDP 依次询问根、.com 和 example.com 的权威服务器，向客户端返回 www.example.com 的示例地址 203.0.113.10。',
  facts:[['层','应用层（第 7 层）'],['端口','UDP / TCP 53'],['转换','把名字转换为 IP 地址'],['层级','根 → 顶级域 → 权威'],['缓存','在每条记录的 TTL 期间'],['定义于','RFC 1034, RFC 1035']] as const,
  layers:['查询','引荐','回答'].map(id=>({id})),
}
export const stages:Stage[] = [
  {title:'询问解析器',label:'笔记本电脑把问题交出去',text:'浏览器和操作系统都没有缓存这个地址。笔记本电脑请求解析器代它找到最终答案。',facts:[['问题','www.example.com，类型 A'],['询问对象','8.8.8.8（递归）'],['标志','RD（期望递归）']]},
  {title:'根服务器',label:'指明通往 .com 的路',text:'解析器刚启动，缓存为空。根服务器从域名最右侧开始，告诉解析器哪些服务器负责 .com。许多解析器在这一步只发送 com，本例发送完整域名。',facts:[['服务器','a.root-servers.net'],['根服务器','13 个名字，1,000 多个任播站点'],['回复','引荐（13 台 .com 服务器）']]},
  {title:'.com 顶级域服务器',label:'指明通往 example.com 的路',text:'.com 服务器返回 example.com 的名称服务器列表。随附的胶水记录给出它们的地址，解析器可以直接联系下一站。',facts:[['服务器','a.gtld-servers.net'],['知道','.com 域名的名称服务器'],['回复','引荐 + 胶水地址']]},
  {title:'权威服务器',label:'给出真正的答案',text:'解析器向负责 example.com 的服务器查询。它从自己的区域记录中取出 www 的 IPv4 地址，并标记为权威回答。',facts:[['服务器','ns1.example.com'],['回答','A 203.0.113.10'],['标志','AA（权威），TTL 3600']]},
  {title:'回答与缓存',label:'笔记本电脑拿到地址',text:'解析器把地址返回给笔记本电脑。双方都可以缓存这条记录，在有效期内复用。',facts:[['回答','A 203.0.113.10'],['标志','RD，RA（可用递归）'],['缓存方','解析器和笔记本电脑']]},
]
export const outro:Stage = {
  title:'名字已解析',label:'并记住一小时',text:'浏览器现在可以连接 203.0.113.10。只要缓存仍然有效，再次访问就能省去逐级查询。',
  facts:[['查询次数','4（笔记本电脑 1 次，解析器 3 次）'],['总时间','0.094 s'],['传输','UDP，端口 53'],['缓存时长','3600 s（TTL）']],
}
export const actors:Actor[] = [
  {id:'192.168.1.10',name:'客户端',kind:'application',description:'请求递归查询',x:117,y:312},
  {id:'8.8.8.8',name:'DNS 解析器',kind:'database',description:'逐级查询并缓存',x:474,y:112},
  {id:'198.41.0.4',name:'根服务器',kind:'database',description:'提供顶级域委派',x:664,y:193},
  {id:'192.5.6.30',name:'.com 顶级域服务器',kind:'database',description:'提供子域委派',x:699,y:298},
  {id:'198.51.100.53',name:'权威服务器',kind:'database',description:'返回主机地址',x:664,y:410},
]
export const host = 'www.example.com'
const router = {x:278,y:230}
const internet = {x:496,y:315}
const answer = '203.0.113.10'
const transactions = [[54871,39486],[38143,20935],[41766,11152],[50911,58884]]
function packet(stage:number,from:number,to:number,ms:number,bytes:number,title:string,summary:string):Interaction {
  const peer=Math.max(from,to)-1
  const [port,id]=transactions[peer]
  const reply=from>to
  const referral=reply && (peer===1 || peer===2)
  const layer=!reply?'查询':referral?'引荐':'回答'
  const time=(ms/1000).toFixed(3)+'s'
  const fields:NonNullable<Interaction['fields']> = [
    ['UDP',reply?'53 → '+port:port+' → 53','源端口 → 目的端口'],
    ['ID',String(id),'同一轮查询与响应共用事务 ID'],
    ['QR',reply?'1':'0','0 查询，1 响应'],
    ['RD',peer===0?'1':'0','期望递归'],['RA',to===0?'1':'0','可用递归'],
    ['AA',from===4?'1':'0','权威回答'],['QNAME',host,'查询名称'],['QTYPE','A','IPv4 地址'],
  ]
  let name='Standard query A '+host
  let detail='A? '+host+(from===0?'\n标志：RD':'')
  if(peer) fields.push(['EDNS','1232 B','UDP 载荷上限'])
  if(referral){
    const root=peer===1
    const domain=root?'com.':'example.com.'
    const ns = root
      ? 'com. NS a.gtld-servers.net …'
      : 'example.com. NS ns1.example.com\nexample.com. NS ns2.example.com'
    name='引荐：'+domain+' NS ×'+(root?13:2)+'（含胶水记录）'
    detail = root ? '没有回答：去问 .com\n' + ns : '转向 example.com\n权威服务器 × 2'
    fields.push(['Authority',ns,'NS · TTL 172800 秒'],['Additional',root?'13 A + 13 AAAA':'ns1.example.com 198.51.100.53 · ns2.example.com 198.51.100.54','胶水记录'])
  }else if(reply){
    name=from===4?'响应 A '+answer+'（权威）':'Standard query response A '+answer
    detail=from===4?host+' A '+answer+'\nTTL 3600 · AA 标志':'A '+answer+' · TTL 3600\n标志：RD RA'
    fields.push(['Answer',host+' A '+answer,'TTL 3600 秒'])
  }
  fields.push(['时间',time,'相对查询起点'],['包长',bytes+' B','示例报文大小'])
  const label=reply?layer:'DNS 查询'
  const via = peer ? [internet] : reply ? [internet,router] : [router,internet]
  return {stage,from,to,via,layer,protocol:"DNS",time,bytes,title,summary,fields,status:label,name,
    packetKind:reply?'response':'request',annotation:{label,detail,showField:false},
    durationMs:from===0?8150:to===0?4900:to===2?4750:3700}
}
export const events = [
  packet(0,0,1,0,75,'请求递归解析','请求通过本地路由器和互联网到达 8.8.8.8。'),
  packet(1,1,2,12,86,'向根服务器查询','解析器向根服务器查询完整域名。'),
  packet(1,2,1,17,882,'返回 .com 服务器列表','返回 13 条 NS 记录及附加地址。'),
  packet(2,1,3,22,86,'向 .com 服务器查询','解析器使用引荐中的地址继续查询。'),
  packet(2,3,1,32,154,'返回权威服务器列表','两条 NS 记录指出 example.com 由谁管理。'),
  packet(3,1,4,42,86,'向权威服务器查询','解析器向 198.51.100.53 请求 A 记录。'),
  packet(3,4,1,62,102,'返回权威 A 记录','权威服务器返回地址和记录的缓存期限。'),
  packet(4,1,0,82,91,'将 IP 地址返回客户端','客户端获得 IPv4 地址，解析器缓存 A 记录。'),
]
export const scene = {title:'名称解析',layout:'dns' as const,actors,events,host,router,internet}
