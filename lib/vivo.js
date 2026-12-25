// One game, seen by the screen and by the presenter's phone. Either can move it. If the internet goes, each keeps
// what it had and still moves; when it comes back, what was pending is sent.
import { rpc, every, store } from './api.js'
import { phase } from './slides.js'

export function session(p_key, onChange) {
  const s = { slide: 0, step: 0, answers: [], real: null, ...store.get('ultimo'), online: true, denied: false }
  let rev = null, pending = null, pushing = false
  const push = async () => {
    if (pushing) return
    pushing = true
    try { while (pending) { const p = pending; rev = await rpc('frasco_go', { p_key, ...p }); if (pending === p) pending = null } }
    finally { pushing = false }
  }
  s.refresh = every(600, async () => {
    try {
      if (pending) await push()
      const h = await rpc('frasco_host', { p_key })
      // an answer that left before our last move must not take us back
      if (!pending && (rev === null || h.rev > rev)) { s.slide = h.slide; s.step = h.step; rev = h.rev }
      s.answers = h.answers; s.real = h.real; s.game = h.game; s.online = true; s.denied = false
      store.set('ultimo', { slide: s.slide, step: s.step, answers: s.answers, real: s.real, game: s.game })
    } catch (e) { s.online = false; s.denied = e.message === 'forbidden' }
    onChange(s)
  })
  s.move = (slide, step) => {
    Object.assign(s, { slide, step }); pending = { p_slide: slide, p_step: step, p_phase: phase(slide, step) }
    onChange(s); push().catch(() => {})
  }
  s.call = async (fn, args = {}) => { const r = await rpc('frasco_' + fn, { p_key, ...args }); await s.refresh(); return r }
  return s
}

/** The next (or previous) point of the talk. */
export function next(slides, { slide, step }, d) {
  const steps = i => slides[i].say.length - 1
  if (d > 0) return step < steps(slide) ? [slide, step + 1] : slide < slides.length - 1 ? [slide + 1, 0] : [slide, step]
  return step > 0 ? [slide, step - 1] : slide > 0 ? [slide - 1, steps(slide - 1)] : [0, 0]
}

/** Keeps the display on, and the pages available without internet once opened. */
export function stayAwake() {
  const on = () => document.visibilityState === 'visible' && navigator.wakeLock?.request('screen').catch(() => {})
  document.addEventListener('visibilitychange', on); on()
  navigator.serviceWorker?.register('sw.js').catch(() => {})
}
