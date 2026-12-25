// The phone of each person. It asks what the game asks, and otherwise sends them to look at the screen.
// Plain JavaScript on purpose: it has to run on everybody's phone, old ones too.
import { rpc, every, store } from './api.js'
import { who } from './dibujos.js'

const app = document.getElementById('app'), fmt = n => Number(n).toLocaleString('es-AR')
let me = store.get('yo'), state = null, view = '', editing = false
if (!me || !me.id) {
  const b = crypto.getRandomValues(new Uint8Array(16))
  me = { id: Array.from(b, x => x.toString(16).padStart(2, '0')).join('') }; store.set('yo', me)
}
const save = more => { me = Object.assign({}, me, more); store.set('yo', me) }

const person = `<svg class="who" viewBox="-60 -70 120 204" aria-hidden="true">${who(0, 0)}</svg>`
const views = {
  wait: () => `${person}<h1>Mirá la pantalla</h1>`,
  number: () => `<h1>¿Cuántos rocklets hay?</h1><form><label>Tu nombre<input name="name" maxlength="24" autocomplete="given-name" required></label>
    <label>Tu número<input name="guess" class="num" inputmode="numeric" autocomplete="off" maxlength="9" required></label><p class="err" role="alert"></p><button>Enviar</button></form>`,
  numberSent: () => `${person}<h1></h1><p class="said">${fmt(me.guess)}</p><p>No se lo digas a nadie.</p><button class="quiet">Cambiar</button>`,
  word: () => `<h1>¿Qué necesitan hoy los chicos?</h1><form><label>Una sola cosa<textarea name="word" maxlength="40" rows="2" required></textarea></label><p class="err" role="alert"></p><button>Enviar</button></form>`,
  wordSent: () => `${person}<h1>¡Gracias!</h1><p class="said small"></p><button class="quiet">Cambiar</button>`,
}

function draw() {
  if (!state) return
  if (me.game !== state.game) save({ game: state.game, guess: null, word: null })
  const p = state.phase, sent = (p === 'number' && me.guess) || (p === 'word' && me.word)
  const v = (p === 'wait' ? 'wait' : sent && !editing ? p + 'Sent' : p) + state.game
  if (v === view) return // never redraw over what someone is typing
  view = v
  app.innerHTML = views[v.replace(/\d+$/, '')]()
  const form = app.querySelector('form'), again = app.querySelector('.quiet')
  if (v.startsWith('numberSent')) app.querySelector('h1').textContent = `¡Listo, ${me.name}!`
  if (v.startsWith('wordSent')) app.querySelector('.said').textContent = me.word
  if (again) again.onclick = () => { editing = true; draw() }
  if (!form) { editing = false; return }
  if (form.name && form.elements.name) form.elements.name.value = me.name || ''
  const num = form.elements.guess
  if (num) num.oninput = () => { const d = num.value.replace(/\D/g, '').slice(0, 7); num.value = d ? fmt(d) : '' }
  form.onsubmit = e => { e.preventDefault(); send(form) }
}

const wait = ms => new Promise(r => setTimeout(r, ms))
async function send(form) {
  const f = form.elements, err = form.querySelector('.err'), button = form.querySelector('button'), number = !!f.guess
  const guess = number ? Number(f.guess.value.replace(/\D/g, '')) : 0, name = number ? f.name.value.trim() : '', word = number ? '' : f.word.value.trim().replace(/\s+/g, ' ')
  err.textContent = number && !name ? 'Falta tu nombre.' : number && !(guess >= 1 && guess <= 1000000) ? 'Poné un número entre 1 y 1.000.000.' : !number && !word ? 'Falta tu respuesta.' : ''
  if (err.textContent) return
  button.disabled = true; button.textContent = 'Enviando…'
  for (let i = 0; ; i++) {
    try {
      await rpc(number ? 'frasco_number' : 'frasco_word', number ? { p_device: me.id, p_name: name, p_guess: guess } : { p_device: me.id, p_word: word })
      save(number ? { name, guess } : { word }); editing = false
      if (document.activeElement) document.activeElement.blur()
      return draw()
    } catch (e) {
      if (!e.server && i < 3) { await wait(700 * (i + 1)); continue }
      err.textContent = e.message === 'closed' ? 'Ya cerramos las respuestas.' : 'No se mandó. Probá de nuevo.'
      button.disabled = false; button.textContent = 'Enviar'
      return
    }
  }
}

app.innerHTML = '<h1>Un segundo…</h1>'
let fails = 0
every(2200 + Math.random() * 600, async () => {
  try { state = await rpc('frasco_state'); fails = 0; draw() }
  catch (e) { if (++fails > 2 && !state) app.innerHTML = '<h1>Sin conexión</h1><p>Seguimos probando.</p>' }
})
