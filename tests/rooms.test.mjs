// Odd rooms: nobody, one, two, thirty who love round numbers, forty with a joker; and thirty long words have to fit.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { serve } from './server.mjs'

const BROWSER = process.env.BROWSER_PATH ?? '/opt/brave-bin/brave', SHOTS = process.env.SHOTS

test('odd rooms', { timeout: 60000 }, async t => {
  const b = await chromium.launch({ executablePath: BROWSER }); t.after(() => b.close())
  await Promise.all([0, 1, 2, 30, 40].map(async size => {
    const s = await serve(), p = await b.newPage({ viewport: { width: 1600, height: 900 }, reducedMotion: 'reduce' }), errors = []; p.on('pageerror', e => errors.push(e.message))
    await s.call('frasco_real', { p_key: s.key, p_real: 312 })
    for (let n = 1; n <= size; n++) await s.call('frasco_number', { p_device: 'device-' + n, p_name: 'Maximiliano Fernández ' + n, p_guess: size === 30 ? [300, 250, 500, 200, 400, 350, 1000][n * n % 7] + (n % 9 ? 0 : n) : n === 40 ? 1000000 : 90 + (n * 37) % 400 })
    await p.goto(s.url + 'pantalla.html#k=' + s.key)
    const at = async (slide, step, phase = 'wait') => {
      await s.call('frasco_go', { p_key: s.key, p_slide: slide, p_step: step, p_phase: phase })
      await p.waitForFunction(([i, k]) => document.querySelectorAll('#stage > section')[i]?.className === 'now at' + k, [slide, step])
      if (SHOTS && size > 1) await p.screenshot({ path: `${SHOTS}/raro-${size}-${slide}-${step}.png` })
    }
    for (const [slide, step] of [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [5, 2], [8, 1]]) await at(slide, step)
    assert.doesNotMatch(await p.innerText('#stage'), /NaN|undefined|Infinity/)
    if (size === 30) assert.ok(await p.evaluate(() => { const g = document.querySelector('.groups'); return g.childElementCount > 2 && g.scrollHeight <= g.clientHeight }), 'the groups fit over the chart')
    if (size === 40) {
      await at(11, 0, 'word')
      for (let i = 1; i <= 30; i++) await s.call('frasco_word', { p_device: 'device-' + i, p_word: `Una respuesta bien larga de cuarenta ${i}`.slice(0, 40) })
      await p.waitForFunction(() => document.querySelector('.words').childElementCount === 30)
      assert.ok(await p.evaluate(() => { const w = document.querySelector('.words'); return w.scrollHeight <= w.clientHeight && w.scrollWidth <= w.clientWidth }))
    }
    assert.deepEqual(errors, []); await s.close()
  }))
})
