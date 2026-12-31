import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
let browser
try {
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined) })
  const page = await browser.newPage({ viewport: { width: 1600, height: 940 } })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
  const button = name => page.getByRole('button', { name, exact: true }).click()
  const course = name => page.locator('.lesson:visible strong').getByText(name, { exact: true }).click()
  const current = () => page.locator('.clock').last().innerText()
  const total = () => page.locator('.clock').first().innerText()
  const svg = page.locator('.diagram .network, .diagram .network-scene')
  const speed = page.getByLabel('播放倍速')
  let release
  const hold = new Promise(resolve => { release = resolve })
  await page.route('**/ReferenceScene-*.js', async route => {
    await hold
    await route.continue()
  })
  await page.goto(server.resolvedUrls.local[0])
  await course('SIP')
  await speed.selectOption('2')
  await button('播放')
  await page.getByRole('button', { name: '暂停', exact: true }).waitFor()
  assert.equal(await svg.count(), 0)
  release()
  await page.locator('.clock').getByText('第 5 条', { exact: true }).waitFor({ timeout: 35000 })
  await button('暂停')
  console.log('Delayed SIP loading crossed stage 1')

  for (const [name, first, count] of [['IMAP',7,18],['SMTP',6,36],['SIP',4,21],['DNS',1,8],['RCS',2,30]]) {
    await course(name)
    await svg.waitFor()
    assert.equal(await page.locator('iframe').count(), 0)
    await page.locator('.stage:visible').first().click()
    await page.getByRole('button', { name: '暂停', exact: true }).waitFor()
    await page.getByRole('button', { name: '播放', exact: true }).waitFor({ timeout: 40000 })
    assert.equal(await total(), first + ' / ' + count)
    assert.equal(await page.locator('.stage.completed').count(), 1)
    await button('下一步')
    assert.equal(await current(), '第 ' + (first + 1) + ' 条')
    await button('上一步')
    assert.equal(await current(), '第 ' + first + ' 条')
    await button('时序图')
    await button('拓扑图')
    await page.locator('.event-detail .inspect-link').click()
    await page.keyboard.press('Escape')
    await button('重置')
    await speed.selectOption('0.5')
    await button('播放')
    await page.waitForTimeout(650)
    await button('暂停')
    await page.waitForTimeout(150)
    const snapshot = () => svg.evaluate(el => el.outerHTML)
    const frozen = await snapshot()
    await page.waitForTimeout(400)
    assert.equal(await snapshot() === frozen, true, name + ' moved while paused')
    await button('播放')
    await page.waitForTimeout(550)
    assert.equal(await snapshot() !== frozen, true, name + ' did not resume')
    await speed.selectOption('2')
    console.log(name, 'stage, step, back, views, inspector, pause and resume OK')
  }
  const glossary = page.locator('.details .glossary')
  for (const name of await page.locator('.lesson:visible strong').allTextContents()) {
    await course(name)
    const overview = page.locator('.course-overview')
    assert.equal(await overview.getByText('本次演示', { exact: true }).count(), 1, name)
    assert.ok((await overview.locator('h4 + p').first().innerText()).trim(), name)
    assert.doesNotMatch(await overview.innerText(), /示例范围/)
    assert.equal(await glossary.count(), 1, name)
    assert.equal(await glossary.evaluate(el => el.open), false, name)
    await glossary.locator('summary').click()
    assert.deepEqual(await glossary.locator('h4').allTextContents(), ['核心实体', '关键术语'], name)
    for (const group of await glossary.locator('dl').all()) {
      assert.ok(await group.locator('dt:visible').count(), name)
    }
    const labels = await glossary.locator('dt').allTextContents()
    assert.equal(new Set(labels).size, labels.length, name)
    if (name === 'SMPP' || name === '国内短信') {
      const entities = await glossary.locator('dl').first().innerText()
      for (const id of ['SMSC', 'MSC', name === 'SMPP' ? 'HLR' : 'ISMG']) {
        assert.ok(entities.includes(id), name + ' missing ' + id)
      }
      await button('下一步')
      await page.locator('.overview-link').click()
      assert.equal(await glossary.evaluate(el => el.open), false)
    }
  }
  console.log('Course overview glossary groups OK')
  await page.setViewportSize({width:390,height:844})
  await svg.waitFor()
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
