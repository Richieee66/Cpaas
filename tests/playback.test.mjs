import { test, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const load = path => vite.ssrLoadModule('/src/' + path)
const { createPlayer } = await load('engine/player.ts')
const { sceneTrack } = await load('engine/usePlayback.ts')
const { referenceTrack } = await load('engine/referenceTrack.ts')
const { smtp, imap } = await load('reference/mail.js')
const { lesson: sip } = await load('reference/sip.js')
const { courses } = await load('lessons/index.ts')
const scripts = { smtp, imap, sip }
const renderer = { clear() {}, snapshot() {}, morph() {}, apply() {}, overview() {}, async run() {} }

beforeEach(t => {
  let now = performance.now()
  const original = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame]
  globalThis.requestAnimationFrame = callback => setImmediate(() => callback(now += 100))
  globalThis.cancelAnimationFrame = clearImmediate
  t.after(() => { [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame] = original })
})

function start(course) {
  const track = course.diagram === 'scene'
    ? sceneTrack(course).track
    : referenceTrack(scripts[course.diagram], renderer)
  const player = createPlayer(course.events.map(event => event.stage))
  const stopped = action => new Promise(resolve => {
    const release = player.subscribe(() => {
      const state = player.snapshot()
      if (!state.playing) {
        release()
        resolve(state)
      }
    })
    action()
  })
  return { player, track, stopped }
}

for (const course of courses) {
  test(course.name + ' stops at every stage boundary and resumes to completion', async t => {
    const { player, track, stopped } = start(course)
    t.after(player.attach(track))
    for (const index of course.stages.keys()) {
      const first = course.events.findIndex(event => event.stage === index)
      const last = course.events.findLastIndex(event => event.stage === index)
      const state = await stopped(() => player.playStage(first))
      assert.deepEqual(state, { cursor: last, progress: 1, playing: false })
    }
    await stopped(() => player.playStage(0))
    const end = { cursor: course.events.length - 1, progress: 1, playing: false }
    assert.deepEqual(await stopped(player.toggle), end)
    player.seek(1)
    assert.deepEqual(await stopped(player.toggle), end)
    assert.deepEqual(await stopped(player.toggle), end)
  })
}

test('play before the SIP drawing module loads continues past the first stage', async t => {
  const course = courses.find(c => c.name === 'SIP')
  const { player, track, stopped } = start(course)
  player.toggle()
  const end = await stopped(() => t.after(player.attach(track)))
  assert.equal(end.cursor, course.events.length - 1)
})

test('a pending stage request remains limited to that stage', async t => {
  const course = courses.find(c => c.name === 'IMAP')
  const { player, track, stopped } = start(course)
  player.playStage(7)
  const end = await stopped(() => t.after(player.attach(track)))
  assert.equal(end.cursor, 8)
})
