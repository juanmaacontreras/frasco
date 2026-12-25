// The big screen. With the presenter's key it follows the game; without it, it is a rehearsal with made-up answers.
// Keys: arrows move, F full screen, C loads answers by hand (paper, when there is no internet).
import { build } from './slides.js'
import { C } from './dibujos.js'
import { session, next, stayAwake } from './vivo.js'
import { key, store } from './api.js'
import sample from './ejemplo.js'

const $ = i => document.getElementById(i), stage = $('stage'), k = new URLSearchParams(location.search).has('ejemplo') ? null : key()
const calm = matchMedia('(prefers-reduced-motion:reduce)')
let slides = [], seen = '', cur = -1, at = -1, hand = store.get('mano', { text: '', real: '' })

const byHand = () => hand.text.split('\n').map((l, i) => {
  const m = /^(.*?)[\s:,=-]*(\d[\d.]*)\s*$/.exec(l.trim()), guess = m && +m[2].replace(/\./g, '')
  return m && guess ? { id: 'm' + i, name: m[1].trim() || 'Sin nombre', guess } : l.trim() && !m ? { id: 'm' + i, name: '', word: l.trim() } : null
}).filter(Boolean)

const count = e => {
  const n = +e.dataset.count, t0 = performance.now(), fmt = v => Math.round(v).toLocaleString('es-AR')
  if (calm.matches) { e.textContent = fmt(n); return }
  const run = t => { if (!e.isConnected) return; const p = Math.min(1, Math.max(0, t - t0) / 1100); e.textContent = fmt(n * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(run) }
  requestAnimationFrame(run)
}

function rebuild(d) {
  if (hand.text + hand.real && d.online && d.game && hand.game && hand.game !== d.game) store.set('mano', hand = { text: '', real: '' }) // paper from before starting over
  const answers = k ? [...d.answers, ...byHand()] : d.answers, real = d.real ?? (+hand.real || null), sig = JSON.stringify([answers.map(a => a.guess && [a.name, a.guess, a.noGuess]).filter(Boolean), real])
  if (sig === seen) return false
  seen = sig; slides = build({ answers, real })
  stage.innerHTML = slides.map(s => `<section>${s.html}</section>`).join('')
  for (const e of stage.querySelectorAll('[data-fit]')) for (let f = 44; f > 22 && e.scrollHeight > e.clientHeight; f -= 2) e.style.fontSize = f - 2 + 'px'
  return true
}

/** Adds the new words and takes off the hidden ones, leaving the rest where they are. */
function words(answers) {
  const box = stage.querySelector('.words'), want = answers.filter(a => a.word && !a.noWord), have = new Map([...box.children].map(e => [e.dataset.id, e]))
  let late = 0
  for (const a of want) {
    let e = have.get(a.id); have.delete(a.id)
    if (!e) { e = document.createElement('span'); e.dataset.id = a.id; e.style.background = C[box.childElementCount % 7]; e.style.animationDelay = late++ * .25 + 's'; box.append(e) }
    if (e.textContent !== a.word) e.textContent = a.word
  }
  for (const e of have.values()) e.remove()
  for (let f = 46; f > 16; f -= 2) { box.style.fontSize = f + 'px'; if (box.scrollHeight <= box.clientHeight) break }
}

function show(d) {
  const fresh = rebuild(d), moved = d.slide !== cur || d.step !== at, other = d.slide !== cur
  words(k ? [...d.answers, ...byHand()] : d.answers.slice(0, d.shown))
  if (!fresh && !moved) return
  cur = d.slide; at = d.step
  stage.classList.toggle('still', !moved)
  ;[...stage.children].forEach((s, i) => { s.className = i === cur ? 'now at' + at : 'at0' })
  const now = stage.children[cur]
  now.querySelectorAll('[data-s]').forEach(e => { e.classList.toggle('on', at >= +e.dataset.s); if (moved && +e.dataset.s === at) e.querySelectorAll('[data-count]').forEach(count) })
  now.querySelectorAll('[data-u]').forEach(e => e.classList.toggle('off', at >= +e.dataset.u))
  if (other) now.querySelectorAll('[data-count]').forEach(e => { if (!e.closest('[data-s]')) count(e) })
  if (!k) { $('say').innerHTML = '<b>Vos decís</b>'; $('say').append(slides[cur].say[at]) }
}

const fit = () => {
  const w = Math.min(innerWidth, (innerHeight - (k ? 0 : 130)) * 16 / 9), z = Math.max(w, 320) / 1600
  $('fit').style.width = 1600 * z + 'px'; $('fit').style.height = 900 * z + 'px'; stage.style.transform = `scale(${z})`
}
document.body.classList.toggle('live', !!k)
addEventListener('resize', fit); fit()

let game
if (k) {
  game = session(k, s => { show(s); $('off').toggleAttribute('hidden', s.online); $('msg').toggleAttribute('hidden', !s.denied) })
  stayAwake()
} else {
  const h = /^#p(\d+)$/.exec(location.hash)
  game = { ...sample, slide: h ? Math.min(12, h[1] - 1) : 0, step: 0, shown: 0, move(slide, step) { Object.assign(this, { slide, step }); show(this); history.replaceState(null, '', '#p' + (slide + 1)) } }
}
show(game)
// in the rehearsal the words arrive little by little too
if (!k) setInterval(() => { if (game.slide === 11 && game.shown < game.answers.length) { game.shown++; show(game) } }, 700)

const go = d => game.move(...next(slides, game, d))
const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
$('next').onclick = () => go(1); $('prev').onclick = () => go(-1)
$('fit').onclick = e => k ? full() : go(e.clientX < innerWidth * .3 ? -1 : 1)
addEventListener('keydown', e => {
  if ($('mano').open || e.ctrlKey || e.metaKey || e.altKey) return
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { if (e.key === ' ' && e.target.closest('button')) return; e.preventDefault(); go(1) }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1) }
  else if (e.key.toLowerCase() === 'f') full()
  else if (e.key.toLowerCase() === 'c' && k) { e.preventDefault(); $('mreal').value = hand.real; $('mlist').value = hand.text; $('mano').showModal() }
})
$('mano').addEventListener('close', () => { hand = { text: $('mlist').value, real: $('mreal').value.replace(/\D/g, ''), game: game.game }; store.set('mano', hand); show(game) })
