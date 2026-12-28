export function Inbox({arrival}:{arrival:number}){
  return <g stroke="var(--device-ink)" strokeWidth="1.8" strokeLinejoin="round" fill="var(--surface)">
    <path d="M-50 16 0-13 58 18 7 48Z" fill="var(--shadow)" stroke="none"/>
    <path d="M-46 -8 0 -33 46 -8 0 19Z" fill="var(--subtle)"/>
    <path d="M-46 -8 0 -33V-7L-46 17Z" fill="var(--line)"/>
    <path d="M0 -33 46 -8V17L0-7Z"/>
    <g transform={`translate(0 ${-72*(1-arrival)}) skewY(-16)`} opacity={arrival}>
      <rect x="-30" y="-39" width="60" height="44" rx="3"/>
      <path d="M-29-37 0-14 29-37M-28 3-8-20M28 3 8-20" fill="var(--subtle)"/>
    </g>
    <path d="M-46 -8 -33 -1 -29 9 -14 17 -10 11 0 17V42L-46 16Z"/>
    <path d="M0 17 11 11 15 17 30 9 34-1 46-8V16L0 42Z" fill="var(--subtle)"/>
    <g opacity={arrival}>
      <circle cx="37" cy="-37" r="13" fill="var(--green)" stroke="var(--surface)" strokeWidth="3"/>
      <text x="37" y="-32" style={{fill:'white',stroke:'none',fontSize:15}}>1</text>
    </g>
  </g>
}

export function MailServer({outgoing}:{outgoing:boolean}){
  return <g stroke="var(--device-ink)" strokeWidth="1.7" strokeLinejoin="round" fill="var(--surface)">
    <path d="M-42 23 0 0 52 26 10 50Z" fill="var(--shadow)" stroke="none"/>
    <path d="M-38-24 0-45 38-24 0-3Z" fill="var(--subtle)"/>
    <path d="M-38-24 0-3V43L-38 22Z"/>
    <path d="M0-3 38-24V22L0 43Z" fill="var(--subtle)"/>
    <path d="M-26-24 0-38 26-24 0-10Z" fill="var(--line)"/>
    <path d="M-38 15 0 36 38 15M-38 20 0 41 38 20" strokeWidth="1.2"/>
    <g transform="translate(-19 3) skewY(29)">
      <rect x="-13" y="-10" width="26" height="19" rx="2"/>
      <path d="M-12-8 0 1 12-8" fill="none"/>
    </g>
    <g transform="translate(19 10) skewY(-29)">
      <path d="M-13 10H13M-13 15H13"/>
      <path d="M0 5V-14M-7-7 0-14 7-7" transform={outgoing?'':'rotate(180 0 -5)'} strokeWidth="3" fill="none"/>
    </g>
  </g>
}
