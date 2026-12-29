import {lesson,network,renderer,player,clock} from './sip.js'
const canvas = document.querySelector('.simulation')
canvas.innerHTML = network()

const svg = renderer(canvas.querySelector('.network'))


// Non-packet events (camera moves, reveals and notes) never add rows.
window.attachPlayer = (notify) => {
  let stopStage = null
  const controls = player(lesson, svg, state => {
    const total = state.packets.length
    const past = state.packets.filter(p => p === 'past').length
    const active = state.packets.indexOf('current')
    const inFlight = state.running && state.event?.type === 'packet'
    const cursor = !state.started ? -1 : active >= 0 ? active : Math.min(total-1,
      state.event?.type === 'note' ? past-1 : past)
    const progress = cursor < 0 || state.done ? 1 :
      inFlight || (active < 0 && past <= cursor) ? 0 : cursor === total-1 ? .95 : 1
    if (stopStage !== null && state.steps[stopStage] === "done") {
      stopStage = null
      if (state.playing) controls.pause()
    }
    notify(cursor, progress, state.playing)
  })
  return {...controls,
    jump(stage) { stopStage = stage; controls.jump(stage) },
    seekPacket(index) { stopStage = null; controls.seekPacket(index) },
    speed: value => clock.setSpeed(value),
    theme: dark => document.documentElement.dataset.theme = dark ? 'dark' : 'light'}
}
