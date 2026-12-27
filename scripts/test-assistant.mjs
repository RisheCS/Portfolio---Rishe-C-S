import assert from 'node:assert/strict'
import { createServer, preview } from 'vite'
import { chromium } from '@playwright/test'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, appType: 'spa' })
let browser
try {
  await server.listen()
  const port = server.httpServer.address().port
  const { retrieve } = await server.ssrLoadModule('/src/assistant/retrieval.ts')
  for (const [question, expected] of [
    ['What technologies does Rishe use?', 'Core & backend'],
    ['Which projects use AI?', 'Speech-to-Sign Language Converter'],
    ['Where does Rishe work?', 'Full-Stack Developer'],
    ['Explain the speech-to-sign project', 'Speech-to-Sign Language Converter'],
    ['How can I contact him?', 'Contact Rishe'],
    ['View CV', 'View CV'],
    ['Who is Rishe?', 'About Rishe'],
    ['Which database does he use?', 'Data & AI'],
    ['How do I get in touch?', 'Contact Rishe'],
  ]) assert.ok(retrieve(question).sources.some(s => s.title.includes(expected)), question)
  assert.equal(retrieve('What is the weather on Mars?').sources.length, 0)

  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  const externalRequests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => { if (/^https?:/.test(request.url()) && !request.url().startsWith('http://127.0.0.1:')) externalRequests.push(request.url()) })
  await page.addInitScript(() => {
    const Recognition = class {
      start() { setTimeout(() => this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'How can I contact him?' } }] }), 50) }
      abort() {}
    }
    window.webkitSpeechRecognition = Recognition
    window.SpeechRecognition = Recognition
    let current
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class {
      constructor(text) { this.text = text }
    } })
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speak(utterance) { current = utterance; setTimeout(() => { if (current === utterance) utterance.onstart?.() }, 20) },
      cancel() { const old = current; current = null; old?.onend?.() },
    } })
  })
  await page.goto(`http://127.0.0.1:${port}/`)
  const dimensions = await page.evaluate(async () => {
    const { embedQuestion } = await import('/src/assistant/semantic.ts')
    return Promise.race([
      embedQuestion('What technologies does Rishe use?').then(v => v.length),
      new Promise((_, reject) => setTimeout(() => reject(Error('Semantic model timed out')), 60000)),
    ])
  })
  assert.equal(dimensions, 384)
  await page.getByRole('button', { name: 'Ask Rishe’s robot' }).click()
  const panel = page.getByRole('dialog', { name: 'Rishe’s robot assistant' })
  await panel.getByRole('textbox', { name: 'Your question' }).fill('Explain the speech-to-sign project')
  await panel.getByRole('button', { name: 'Send', exact: true }).click()
  await panel.getByRole('link', { name: /Speech-to-Sign Language Converter/ }).waitFor({ timeout: 30000 })
  await panel.getByRole('button', { name: /Voice input/ }).click()
  await panel.getByRole('link', { name: /Contact Rishe/ }).waitFor({ timeout: 30000 })
  await panel.getByRole('button', { name: 'Spoken replies off' }).click()
  await page.locator('.robot-stage[data-assistant-state="speaking"]').waitFor()
  assert.equal(await page.locator('.robot-speaking-mouth').isVisible(), true)
  await panel.getByRole('button', { name: 'Spoken replies on' }).click()
  await page.locator('.robot-stage[data-assistant-state="idle"]').waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await panel.count(), 0)
  await page.getByRole('button', { name: 'Choose color theme' }).click()
  await page.getByRole('button', { name: 'Iron Man' }).click()
  await page.locator('html[data-theme="iron"] .robot-stage[data-robot-theme="iron"]').waitFor()
  assert.equal(await page.locator('#iron-core').count(), 1)
  if (process.env.SCREENSHOT_PATH) {
    await page.waitForTimeout(1200)
    await page.screenshot({ path: process.env.SCREENSHOT_PATH })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Ask Rishe’s robot' }).click()
  await panel.getByRole('textbox', { name: 'Your question' }).waitFor()
  await panel.getByRole('button', { name: 'Close assistant' }).click()
  assert.deepEqual(errors, [])
  if (process.env.TEST_PRODUCTION === '1') {
    const production = await preview({ preview: { host: '127.0.0.1', port: 0 } })
    try {
      await page.goto(`http://127.0.0.1:${production.httpServer.address().port}/`)
      await page.getByRole('button', { name: 'Ask Rishe’s robot' }).click()
      await panel.getByRole('textbox', { name: 'Your question' }).fill('What technologies does Rishe use?')
      await panel.getByRole('button', { name: 'Send', exact: true }).click()
      await panel.getByRole('link', { name: /Core & backend/ }).waitFor({ timeout: 30000 })
      assert.equal(await panel.getByText(/Using keyword search/).count(), 0, 'Production semantic model should load')
      assert.deepEqual(externalRequests, [], 'Search should load from the portfolio origin')
    } finally {
      await new Promise(resolve => production.httpServer.close(resolve))
    }
  }
  console.log('Retrieval and desktop/mobile assistant checks passed.')
} finally {
  await browser?.close()
  await server.close()
}
