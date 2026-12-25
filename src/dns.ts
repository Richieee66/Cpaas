import type { Actor } from './animation'
import type { Interaction, Stage } from './smpp'

export const spec = 'https://www.rfc-editor.org/rfc/rfc1034'
export const lesson = {
  title:'域名系统', protocols:'DNS · UDP / 53',
  overview:'输入 www.example.com 后，电脑如何找到服务器地址？跟随一次没有缓存的查询，看看递归解析器怎样逐级找到答案。',
  facts:[['网络层级','应用层 · L7'],['端口','53 · UDP / TCP'],['查询类型','A · IPv4 地址'],['缓存期限','由记录的 TTL 决定'],['规范','RFC 1034 / 1035']],
  assumptions:'参考 Protocol Explorer 的教学示例，地址、时刻和包长为模拟数据。本例使用 UDP，未请求 DNSSEC。',
  layers:['查询','转介','应答'].map(id=>({id})),
}
export const stages:Stage[] = [
  {title:'请求递归解析',label:'客户端询问解析器',text:'本机没有缓存，便把完整域名交给递归解析器，请它返回最终答案。'},
  {title:'查询根服务器',label:'找到 .com 的入口',text:'解析器也没有缓存。根服务器根据域名最右侧的 com，告诉它下一步可以询问哪些顶级域服务器。'},
  {title:'查询 .com 顶级域',label:'找到 example.com 的权威服务器',text:'解析器选择一台 .com 服务器，得到 example.com 的委派信息。NS 记录指向下一组服务器，附加地址帮助解析器联系它们。'},
  {title:'查询权威服务器',label:'取得主机的 A 记录',text:'example.com 的权威服务器管理这个域的记录。它能直接回答 www.example.com 对应的 IPv4 地址。'},
  {title:'返回答案并缓存',label:'客户端获得 IP 地址',text:'解析器把结果返回客户端，按 TTL 缓存记录。有效期内再查询相同记录时，可以直接使用缓存，省去逐级查询。'},
]
export const actors:Actor[] = [
  {id:'192.168.1.10',name:'客户端',kind:'application',description:'请求递归查询',x:117,y:312},
  {id:'8.8.8.8',name:'递归解析器',kind:'database',description:'逐级查询并缓存',x:474,y:112},
  {id:'198.41.0.4',name:'根服务器',kind:'database',description:'提供顶级域委派',x:664,y:193},
  {id:'192.5.6.30',name:'.com 顶级域服务器',kind:'database',description:'提供子域委派',x:699,y:298},
  {id:'198.51.100.53',name:'权威服务器',kind:'database',description:'返回主机地址',x:664,y:410},
]
const host = 'www.example.com'
const answer = '203.0.113.10'
function packet(stage:number,from:number,to:number,ms:number,bytes:number,title:string,summary:string,value?:string):Interaction {
  const layer = !value ? '查询' : value===answer ? '应答' : '转介'
  const time = (ms/1000).toFixed(3)+'s'
  const fields:NonNullable<Interaction['fields']> = [
    ['传输','UDP · 53','DNS 服务端口'],['QNAME',host,'查询名称'],['QTYPE','A','IPv4 地址'],
    ['RD',from===0 || to===0?'1':'0','客户端请求递归，解析器向上游进行迭代查询'],
  ]
  if(value) fields.push(['AA',from===4?'1':'0','是否为权威应答'],[layer==='转介'?'Authority':'Answer',value,summary])
  fields.push(['时间',time,'相对查询起点'],['包长',bytes+' B','示例报文大小'])
  return {stage,from,to,layer,time,bytes,title,summary,fields,status:title,
    name:value ? title+' · '+value : '查询 A '+host,packetKind:value?'response':'request',
    annotation:{label:title,detail:value ?? host},durationMs:from===0 ? 8150 : to===0 ? 4900 : 3700}
}
export const events = [
  packet(0,0,1,0,75,'递归查询','请求通过本地路由器和互联网到达 8.8.8.8。'),
  packet(1,1,2,12,86,'询问根域','解析器向根服务器查询完整域名。'),
  packet(1,2,1,17,882,'转介到 .com','返回 13 条 NS 记录及附加地址。','.com · NS ×13 + glue'),
  packet(2,1,3,22,86,'询问 .com','解析器使用转介中的地址继续查询。'),
  packet(2,3,1,32,154,'转介到子域','返回两条 NS 记录及附加地址，指出 example.com 由谁管理。','example.com · NS ×2 + glue'),
  packet(3,1,4,42,86,'询问权威服务器','解析器向 198.51.100.53 请求 A 记录。'),
  packet(3,4,1,62,102,'权威应答','权威服务器返回地址和记录的缓存期限。',answer),
  packet(4,1,0,82,91,'返回解析结果','客户端获得 IPv4 地址，解析器缓存 A 记录。',answer),
]
export const scene = {title:'www.example.com',actors,events}
