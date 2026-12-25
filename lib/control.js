// The presenter's phone: what to say, the next step, and who answered.
import { build } from './slides.js'
import { session, next, stayAwake } from './vivo.js'
import { key } from './api.js'
import { fmt } from './juego.js'

const $ = i => document.getElementById(i), k = key(), digits = s => +s.replace(/\D/g, '') || null
const typing = e => { e.oninput = () => { const d = digits(e.value); e.value = d ? fmt(d) : '' } }
let list = ''

function show(s) {
  const slides = build(s), { name, say } = slides[s.slide], steps = say.length, words = s.slide === 11
  const rows = s.answers.filter(a => words ? a.word : a.guess), off = a => words ? a.noWord : a.noGuess
  $('name').textContent = steps > 1 ? `${name} ${s.step + 1}/${steps}` : name
  $('count').textContent = `${rows.filter(a => !off(a)).length} respuestas`
  $('off').toggleAttribute('hidden', s.online)
  $('say').textContent = s.denied || !k ? 'Este link no es el de hoy.' : say[s.step]
  $('realbox').hidden = s.slide > 1
  if (document.activeElement !== $('real')) $('real').value = s.real ? fmt(s.real) : ''
  $('answers').hidden = s.slide > 2 && !words
  $('add').hidden = words
  $('prev').disabled = !s.slide && !s.step
  $('next').disabled = s.slide === slides.length - 1 && s.step === steps - 1
  const sig = JSON.stringify([words, rows])
  if (sig === list) return
  list = sig
  $('answers').querySelector('h2').textContent = words ? 'Lo que escribieron' : 'Respuestas'
  $('answers').querySelector('ul').replaceChildren(...[...rows].reverse().map(a => {
    const li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('span'), n = document.createElement('b')
    t.textContent = words ? a.word : a.name; n.textContent = words ? '' : fmt(a.guess)
    li.classList.toggle('gone', off(a))
    b.className = 'round'; b.ariaLabel = off(a) ? 'Volver a poner' : 'Sacar de la pantalla'
    b.innerHTML = `<svg class="ic"><use href="#i-${off(a) ? 'undo' : 'close'}"/></svg>`
    b.onclick = () => game.call('hide', { p_id: a.id, p_what: words ? 'word' : 'guess', p_hide: !off(a) }).catch(() => {})
    li.append(t, n, b)
    return li
  }))
}

const game = session(k ?? '', show)
show(game); stayAwake()

const saveReal = async () => {
  const p_real = digits($('real').value)
  if (p_real && p_real !== game.real) { game.real = p_real; await game.call('real', { p_real }).catch(() => {}) }
}
typing($('real')); typing($('add').elements.guess)
$('real').onchange = saveReal
$('prev').onclick = () => game.move(...next(build(game), game, -1))
$('next').onclick = async () => {
  await saveReal()
  const to = next(build(game), game, 1)
  if (to[0] > 0 && !game.real) { $('realbox').classList.add('need'); return $('real').focus() }
  $('realbox').classList.remove('need'); scrollTo(0, 0); game.move(...to)
}
$('add').onsubmit = async e => {
  e.preventDefault()
  const f = e.target.elements, p_name = f.name.value.trim(), p_guess = digits(f.guess.value)
  if (!p_name || !p_guess) return
  try { await game.call('add', { p_name, p_guess }); e.target.reset(); f.name.focus() } catch { $('off').removeAttribute('hidden') }
}
const send = (id, url) => { $(id).onclick = () => navigator.share ? navigator.share({ url }).catch(() => {}) : navigator.clipboard.writeText(url) }
send('link', new URL('./', location.href).href); send('screen', new URL(`pantalla.html#k=${encodeURIComponent(k ?? '')}`, location.href).href)
let sure
$('reset').onclick = async () => {
  const t = $('reset').querySelector('span'), back = () => { clearTimeout(sure); sure = 0; t.textContent = 'Empezar de cero' }
  if (!sure) { t.textContent = '¿Borrar todas las respuestas?'; sure = setTimeout(back, 4000); return }
  back(); await game.call('reset').catch(() => {})
}
