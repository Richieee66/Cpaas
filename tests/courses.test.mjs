import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const { Topology } = await vite.ssrLoadModule('/src/components/Topology.tsx')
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

for (const name of ['国内短信', '国际短信']) {
  test(name + ' shows one processing result at a time and clears it on completion', () => {
    const { events, scene } = courses.find(course => course.name === name)
    events.forEach((event, cursor) => {
      if (event.layer !== '平台处理') return
      const labels = event.processingLabels
      assert.ok(labels?.length)
      const render = progress => renderToStaticMarkup(createElement(Topology, { scene, cursor, progress }))
      labels.forEach((label, index) => {
        const frame = render((index + .5) / labels.length)
        assert.equal(frame.match(/class="entity-note"/g)?.length, 1)
        assert.ok(frame.includes('>' + label + '</text>'))
      })
      assert.doesNotMatch(render(1), /class="entity-note"/)
    })
  })
}

const packets = name => courses.find(course => course.name === name).events
const field = (packet, key) => packet.fields.find(([name]) => name === key)?.[1]

for (const [protocol, key] of [['SGIP', 'SequenceNumber'], ['SMGP', 'Sequence_Id']]) {
  test(protocol + ' responses echo the request sequence', () => {
    const exchanges = packets(protocol).filter(e => e.layer === protocol)
    const used = new Set()
    for (let i = 0; i < exchanges.length; i += 2) {
      const request = exchanges[i], response = exchanges[i + 1]
      const sequence = field(request, key)
      assert.ok(sequence && !used.has(sequence))
      used.add(sequence)
      assert.equal(response.name, request.name + '_RESP')
      assert.equal(field(response, key), sequence)
    }
  })

  test(protocol + ' submission length counts encoded bytes', () => {
    const submit = packets(protocol).find(e => e.name === protocol + '_SUBMIT')
    const text = field(submit, 'MessageContent')
    // 示例正文只有 ASCII 和 GBK 双字节汉字、标点。
    const bytes = protocol === 'SGIP' ? text.replace(/[^\x00-\x7f]/g, 'xx').length : Buffer.byteLength(text, 'utf16le')
    assert.equal(Number(field(submit, 'MessageLength')), bytes)
  })
}

test('SGIP report references the original submit sequence', () => {
  const get = command => packets('SGIP').find(e => e.name === 'SGIP_' + command)
  const sequence = field(get('SUBMIT'), 'SequenceNumber')
  assert.equal(field(get('REPORT'), 'SubmitSequence'), sequence)
  assert.match(sequence, /time=\d{10}\b/)
  assert.equal(field(get('SUBMIT_RESP'), 'MsgID'), undefined)
})

test('CMPP IDs carry valid timestamps and the report identifies the submission', () => {
  const events = packets('CMPP')
  const report = events.find(e => field(e, 'Submit_time'))
  const id = field(events.find(e => e.name === 'CMPP_SUBMIT_RESP'), 'Msg_Id')
  assert.equal(field(report, 'Msg_Content.Msg_Id'), id)
  for (const e of events.filter(e => field(e, 'Msg_Id'))) {
    const bits = BigInt(field(e, 'Msg_Id'))
    const parts = [bits >> 60n, bits >> 55n & 31n, bits >> 50n & 31n, bits >> 44n & 63n, bits >> 38n & 63n]
    const [month, day, hour, minute, second] = parts
    assert.ok(month >= 1 && month <= 12 && day >= 1 && day <= 31 && hour < 24 && minute < 60 && second < 60)
    if (field(e, 'Msg_Id') === id) {
      assert.equal(parts.slice(0, 4).map(n => String(n).padStart(2, '0')).join(''), field(report, 'Submit_time').slice(2))
    }
  }
})

test('DNS referral includes both authoritative nameservers', () => {
  const referral = packets('DNS').find(e => e.name.includes('NS ×2'))
  for (const host of ['ns1.example.com', 'ns2.example.com']) assert.ok(field(referral, 'Authority').includes(host))
})

test('SMTP envelope includes the advertised SIZE parameter', () => {
  const envelope = packets('SMTP').find(e => e.name.includes('SIZE='))
  assert.ok(field(envelope, '报文').includes(envelope.name.match(/SIZE=\d+/)[0]))
})

test('Email negotiates pipelining after TLS before sending the envelope', () => {
  const events = packets('Email')
  const start = events.findIndex(e => e.name === '220 Ready')
  const [hello, capabilities, envelope] = events.slice(start + 1)
  assert.match(hello.name, /^EHLO/)
  assert.doesNotMatch(hello.name, /MAIL FROM/)
  assert.equal(capabilities.from, hello.to)
  assert.match(capabilities.name, /250.*PIPELINING/)
  assert.match(envelope.name, /MAIL FROM/)
})

test('WhatsApp subscription only describes webhook configuration', () => {
  const event = packets('WhatsApp').find(e => e.name === 'subscribed_apps')
  assert.match(event.summary, /订阅/)
  assert.doesNotMatch(event.summary, /计费|结算/)
})
