
export function cameraEase(t:number) {
  return t < .5 ? 4*t**3 : 1-4*(1-t)**3
}

export const width = 780
export const height = 520

// Protocol Explorer Enhanced, renderer tp/P: frame the displayed nodes, not a packet's endpoints.
export function networkFrame(box:DOMRect, viewport:DOMRect) {
  const w=viewport.width, h=viewport.height
  if (!w || !h || !box.width || !box.height) return '0 0 780 520'
  const scale=Math.min(w/(box.width+28),h/(box.height+28),w/470)
  return [box.x+box.width/2-w/scale/2,box.y+box.height/2-h/scale/2,w/scale,h/scale].join(' ')
}

export function projector(x:number,y:number,zoom:number) {
  return (p:{x:number;y:number}) => ({x:width/2+(p.x-x)*zoom,y:height/2+(p.y-y)*zoom})
}
