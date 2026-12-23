import { ramp, smooth } from '../animation'

const blue = 'var(--blue)'
const muted = 'var(--muted)'
const success = 'var(--green)'
const surface = 'var(--surface)'
const ink = 'var(--text)'
const checks: Record<string, string[]> = {
  'API 鉴权': ['账号', '请求时间', '出口 IP'],
  '参数校验': ['号码格式', '签名匹配', '模板匹配', '填入变量'],
  '内容风控': ['敏感词', '黑名单', '发送频率', '反欺诈'],
}

function Actions({step,p}: {step:string,p:number}) {
  const labels = checks[step]
  if (!labels) return <Routes p={p}/>
  const auth = step === 'API 鉴权'
  const scan = step === '内容风控'
  const n = labels.length
  const done = Math.floor(p*n)
  const gap = 444/(n-1)
  const position = 168 + gap*Math.max(0,p*n-1)
  return <>
    <g fontSize="20">
      {auth ? <text x="390" y="105">企业接口 · {done===n?'身份已确认':'验证调用身份'}</text> :
      <text x="390" y="105">
        <tspan fill={!scan && done===1?blue:ink}>【示例品牌】</tspan>
        <tspan fill={!scan && done===2?blue:ink}>您的取件码为 </tspan>
        <tspan fill={blue}>{scan||done===n?'8526':'{code}'}</tspan>
        <tspan>。查询 t.example/p</tspan>
      </text>}
      {scan && p<1 && <rect className="moving-point" x={175+430*p} y="84" width="3" height="26" fill={success}/>}
    </g>
    <path d="M168 137H612" className="network-link"/>
    <path d={`M168 137 H${position}`} stroke={success} strokeWidth="2"/>
    {labels.map((label,i)=><g key={label} transform={`translate(${168+gap*i} 137)`}>
      <circle r="11" fill={i<done?success:surface} stroke={i<=done?blue:'var(--line)'} strokeWidth={i<done?0:2}/>
      {i<done ? <path d="M-5 0l4 4 7-8" stroke="white" strokeWidth="2.5" fill="none"/> :
        i===done && <circle r="5" fill={blue}/>}
      <text y="37" fontSize="18" fill={i>done?muted:ink}>{label}</text>
    </g>)}
    {p<1 && <circle className="moving-point" cx={position} cy="137" r="5" fill={blue}/>}
  </>
}

function Routes({p}: {p:number}) {
  const reveal = smooth(ramp(p,[.28,.48]))
  return <>
    <text x="390" y="91" fontSize="19">138****1234 · {p<.24?'识别运营商':'中国移动'}</text>
    {['移动 CMPP','联通 SGIP','电信 SMGP'].map((name,i)=>{
      const x=196+194*i
      const selected=i===0 && p>=.24
      const result=p>=[.9,.73,.56][i]
      return <g key={name}>
        <g opacity={i && p>=.24?.43:1}>
          <path d={`M390 97V105H${x}V117`} className="network-link" style={{stroke:selected?blue:undefined}}/>
          <text x={x} y="131" fontSize="17" fill={selected?blue:ink}>{name}</text>
        </g>
        <g opacity={reveal}>
          <path d={`M196 137V147H${x}V164`} className="network-link"/>
          <circle cx={x} cy="160" r="5" fill={result?[success,'var(--amber)',muted][i]:muted}/>
          <text x={x} y="185" fontSize="17" fill={result && i?muted:ink}>通道 {'ABC'[i]} · {result?['✓ 选用','拥塞','未报备'][i]:'检查中'}</text>
        </g>
      </g>
    })}
  </>
}

interface Props {
  step:string
  previous?:string
  progress:number
  focus:number
  exiting:boolean
  x:number
  y:number
}

export function PlatformCheck({step,previous,progress,focus,exiting,x,y}:Props) {
  const opacity = exiting ? 1-focus : previous ? 1 : focus
  const blend = smooth(ramp(progress,[0,.12]))
  const p = ramp(progress,[previous ? .12 : .2,.78])
  return <g className="sms-check" textAnchor="middle" fill={ink} opacity={opacity} aria-label={'短信平台 · '+step}>
    <path d={`M${x} ${y} V195`} stroke={blue} strokeDasharray="4 3" strokeWidth="2"/>
    <circle cx={x} cy={y} r="5" fill={blue}/>
    <g transform={`translate(0 ${(1-opacity)*14})`}>
      <rect x="95" y="64" width="590" height="131" fill={surface} fillOpacity=".97" stroke="var(--line)" rx="4"/>
      <path d="M265 195h65" stroke={blue} strokeWidth="3"/>
      {previous && blend<1 && <g opacity={1-blend}><Actions step={previous} p={1}/></g>}
      <g opacity={previous?blend:1}><Actions step={step} p={p}/></g>
    </g>
  </g>
}
