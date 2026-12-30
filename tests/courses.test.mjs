import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const { courses } = await vite.ssrLoadModule('/src/lessons/index.ts')

test('DNS shows the protocol separately from the message category', () => {
  const dns = courses.find(course => course.name === 'DNS')
  assert.deepEqual(new Set(dns.events.map(event => event.protocol)), new Set(['DNS']))
  assert.deepEqual(new Set(dns.events.map(event => event.layer)), new Set(['查询', '引荐', '回答']))
})

for (const course of courses) {
  test(course.name + ' legend covers each displayed category exactly once', () => {
    const ids = course.lesson.layers.map(layer => layer.id)
    assert.deepEqual([...ids].sort(), [...new Set(course.events.map(event => event.layer))].sort())
  })
}
