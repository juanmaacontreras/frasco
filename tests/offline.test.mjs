// The worst day: no internet at all, answers on paper. The screen was opened once before, at home.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { readFile, readdir } from 'node:fs/promises'
import { serve } from './server.mjs'

test('every file of the screen and the control is kept for later', async () => {
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8')
  for (const dir of ['lib', 'img']) for (const f of await readdir(new URL(`../${dir}`, import.meta.url))) if (f !== 'celu.js') assert.ok(sw.includes(`'${dir}/${f}'`), f)
})

test('the whole talk from paper, without internet', { timeout: 60000 }, async t => {
  const s = await serve(), b = await chromium.launch({ executablePath: process.env.BROWSER_PATH ?? '/opt/brave-bin/brave' }); t.after(() => b.close())
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, reducedMotion: 'reduce' }), errors = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(e.message))
  await p.goto(s.url + 'pantalla.html#k=' + s.key)
  await p.waitForFunction(async () => (await (await caches.open('frasco')).keys()).length >= 16)
  await s.close()
  await p.goto(s.url + 'pantalla.html')
  await p.waitForSelector('.now'); await p.keyboard.press('c')
  await p.fill('#mreal', '312'); await p.fill('#mlist', 'Sofi 315\nLeo: 1.200\n Caro  250 \n\n423\nQue los escuchen'); await p.click('#mano button')
  const all = []
  for (let i = 0; i < 40; i++) { all.push(await p.innerText('section.now')); await p.keyboard.press('ArrowRight') }
  const text = all.join('\n')
  assert.match(text, /4\s+ya respondieron/); assert.match(text, /Había\s+312/); assert.match(text, /Más cerca: Sofi, 315/); assert.match(text, /Más optimista: Leo, 1\.200/)
  assert.match(text, /Que los escuchen/); assert.match(text, /la mirada de cada uno/)
  assert.ok(await p.evaluate(() => document.querySelector('img[src*=galton]').naturalWidth > 0 && document.querySelector('img[src*=bernoulli]').naturalWidth > 0), 'the portraits are there')
  assert.deepEqual(errors, [])
})
