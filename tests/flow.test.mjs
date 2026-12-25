// A whole game in real browsers: phones, control and screen. SHOTS=dir keeps pictures of it.
// `npm run online` plays it on the published site, with the key in .env.local.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { serve } from './server.mjs'
import { published } from './published.mjs'
import sample from '../lib/ejemplo.js'

const BROWSER = process.env.BROWSER_PATH ?? '/opt/brave-bin/brave', SHOTS = process.env.SHOTS

test('a whole game', { timeout: 110000 }, async t => {
  const s = process.env.SITE ? await published(process.env.SITE, process.env.FRASCO_KEY) : await serve(), b = await chromium.launch({ executablePath: BROWSER })
  t.after(async () => { await b.close(); await s.close() })
  const cut = off => s.net ? s.net.down = off : Promise.all(b.contexts().map(c => c.setOffline(off)))
  const errors = [], open = async (path, width, height, more) => {
    const c = await b.newContext({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), p = await c.newPage()
    p.on('pageerror', e => errors.push(path + ' ' + e.message)); await p.goto(s.url + path); return p
  }
  const shot = (p, name) => SHOTS && p.screenshot({ path: `${SHOTS}/${name}.png` })
  const text = (p, sel, re) => p.waitForFunction(([q, r]) => new RegExp(r).test(document.querySelector(q)?.innerText ?? ''), [sel, re], { timeout: 9000 }).catch(async () => assert.fail(`${sel} never said ${re}: ${await p.innerText(sel).catch(() => 'nothing')}`))
  const [screen, control, sofi, leo] = await Promise.all([open('pantalla.html#k=' + s.key, 1600, 900, { colorScheme: 'dark' }), open('control.html#k=' + s.key, 390, 844, { colorScheme: 'dark' }),
    open('', 390, 844, { colorScheme: 'light' }), open('', 360, 640, { colorScheme: 'dark' })])
  assert.ok(!(await screen.evaluate(() => location.href)).includes(s.key), 'the key stays out of the address bar')

  // the number: nothing on screen may hint at one
  await sofi.waitForSelector('form'); await shot(sofi, 'celu-1')
  assert.equal(await screen.locator('section.now [data-u] ellipse').count(), 0)
  assert.equal(await screen.locator('section.now [data-s="1"]').evaluate(e => getComputedStyle(e).opacity), '0')
  await sofi.fill('[name=name]', 'Sofi'); await sofi.fill('[name=guess]', '315'); await sofi.click('form button')
  await text(sofi, 'h1', 'Listo, Sofi'); await shot(sofi, 'celu-2')
  await sofi.click('.quiet'); await sofi.fill('[name=guess]', '1.200'); await sofi.click('form button'); await text(sofi, '.said', '1.200')
  await sofi.click('.quiet'); await sofi.fill('[name=guess]', '315'); await sofi.click('form button'); await text(sofi, '.said', '^315')
  for (const a of sample.answers) if (!['Sofi', 'Leo', 'Naty'].includes(a.name)) await s.call('frasco_number', { p_device: 'device-' + a.id, p_name: a.name, p_guess: a.guess })
  await leo.waitForSelector('form'); await leo.fill('[name=name]', 'Leo <b>'); await leo.fill('[name=guess]', '401')
  await cut(true); await leo.click('form button'); await leo.waitForTimeout(900); await cut(false) // the signal drops while sending
  await text(leo, 'h1', 'Listo, Leo'); await shot(leo, 'celu-2b')
  await control.fill('#add [name=name]', 'Naty'); await control.fill('#add [name=guess]', '462'); await control.click('#add button') // on paper
  await text(control, '#count', '^25'); await text(screen, 'section.now', '25\\s+ya respondieron')
  await shot(screen, 'pantalla-1'); await shot(control, 'control-1')

  // it does not move on without the real number
  await control.click('#next'); await text(control, '#name', '2/2'); await text(sofi, 'h1', 'Mirá la pantalla'); await shot(sofi, 'celu-3')
  await screen.waitForSelector('.now.at1'); await shot(screen, 'pantalla-2')
  await control.click('#next'); assert.match(await control.innerText('#name'), /2\/2/)
  await control.fill('#real', '312'); await control.click('#next')
  await text(screen, 'section.now', 'Había\\s+312'); await shot(screen, 'pantalla-3')

  const where = () => [...document.querySelectorAll('#stage > section')].findIndex(s => s.classList.contains('now')) + document.querySelector('.now').className
  const to = async (name, re) => { for (let i = 0; i < 30; i++) { if (re.test(await screen.innerText('section.now'))) break; const was = await screen.evaluate(where); await control.click('#next'); await screen.waitForFunction(w => [...document.querySelectorAll('#stage > section')].findIndex(s => s.classList.contains('now')) + document.querySelector('.now').className !== w, was) } assert.match(await screen.innerText('section.now'), re); await screen.waitForTimeout(150); await shot(screen, name) }
  await to('pantalla-4', /Cada rocklet/)
  await control.click('#next'); await screen.waitForSelector('.now.at1'); await shot(screen, 'pantalla-5'); assert.match(await screen.innerText('section.now [data-s="1"]'), /Sofi, 315/)
  await control.click('#next'); await screen.waitForSelector('.now.at2'); await shot(screen, 'pantalla-6'); assert.match(await screen.innerText('section.now [data-s="2"]'), /Tomi, 916/)
  await control.click('#next'); await screen.waitForSelector('.now.at3'); assert.match(await screen.innerText('section.now [data-s="3"]'), /Más prudente: Lu, 130/); await shot(screen, 'pantalla-6b')
  await control.click('#next'); await screen.waitForSelector('.now.at4'); assert.match(await screen.innerText('section.now [data-s="4"]'), /305 (Ro y Agus|Agus y Ro)[\s\S]*423 (Caro y Nico|Nico y Caro)/ /* same instant, either order */); await shot(screen, 'pantalla-7')
  await to('pantalla-8', /¿Y nosotros\?/)
  await control.click('#next'); await control.click('#next'); await screen.waitForSelector('.now.at2')
  assert.match(await screen.innerText('section.now'), /341[\s\S]*21 de los 25/); await shot(screen, 'pantalla-9'); await shot(control, 'control-2')

  // the internet goes away: screen and control still move, and meet again when it returns
  await cut(true)
  await screen.keyboard.press('ArrowRight'); await screen.waitForSelector('text=Unos se quedan cortos'); await screen.keyboard.press('ArrowRight')
  await screen.waitForSelector('#off:not([hidden])'); await cut(false)
  await text(control, '#name', 'Bernoulli 2/3'); await control.click('#next'); await screen.waitForSelector('.now.at2'); await shot(screen, 'pantalla-10')
  await to('pantalla-11', /voz alta/); await to('pantalla-12', /De dónde salió|de dónde salió/); await control.click('#next'); await screen.waitForSelector('.now.at1'); await shot(screen, 'pantalla-13')

  // the words arrive one by one, with no counter
  await to('pantalla-14', /Qué necesitan hoy/)
  assert.doesNotMatch(await screen.innerText('section.now'), /respond/)
  await sofi.waitForSelector('textarea'); await shot(sofi, 'celu-4'); await sofi.fill('textarea', 'Que los escuchen'); await sofi.click('form button')
  await text(sofi, 'h1', 'Gracias'); await text(screen, 'section.now .words', '^Que los escuchen$')
  await leo.waitForSelector('textarea'); await leo.fill('textarea', 'Jugar <i>más</i>'); await leo.click('form button'); await text(screen, 'section.now .words', 'Jugar <i>más</i>')
  await shot(screen, 'pantalla-15')
  for (const a of sample.answers.filter(a => a.word)) await s.call('frasco_word', { p_device: 'device-' + a.id, p_word: a.word })
  await text(screen, 'section.now .words', 'escuchen de verdad'); await screen.waitForTimeout(200); await shot(screen, 'pantalla-16')
  await control.click('#answers li:last-child button'); await screen.waitForFunction(() => !/^Que los escuchen$/.test(document.querySelector('.words').firstChild.textContent)); await shot(control, 'control-3')
  await to('pantalla-17', /Nadie lo ve todo/); await text(sofi, 'h1', 'Mirá la pantalla')

  // rehearsals leave nothing behind: neither paper answers nor the real number
  await screen.keyboard.press('c'); await screen.fill('#mreal', '999'); await screen.fill('#mlist', 'Papel 500'); await screen.click('#mano button')
  assert.equal(await screen.evaluate(() => JSON.parse(localStorage.getItem('frasco-mano')).text), 'Papel 500')
  await control.click('#reset'); await text(control, '#reset', 'Borrar'); await control.click('#reset')
  await sofi.waitForSelector('[name=guess]'); assert.equal(await sofi.inputValue('[name=name]'), 'Sofi'); await text(screen, 'section.now', '^¿Cuántos[\\s\\S]*\\s0\\s')
  assert.equal(await control.inputValue('#real'), ''); assert.deepEqual(await screen.evaluate(() => JSON.parse(localStorage.getItem('frasco-mano'))), { text: '', real: '' })
  assert.equal(await sofi.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.equal(await control.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.deepEqual(errors, [])
})
