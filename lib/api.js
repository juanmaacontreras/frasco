// Talks to the database functions of db/frasco.sql. Plain requests every couple of seconds: nothing to reconnect.
import { URL_BASE, ANON } from './config.js'

export async function rpc(fn, args = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000)
  try {
    const r = await fetch(`${URL_BASE}/rest/v1/rpc/${fn}`, { method: 'POST', signal: c.signal, cache: 'no-store',
      headers: { 'content-type': 'application/json', apikey: ANON, authorization: `Bearer ${ANON}` }, body: JSON.stringify(args) })
    const body = await r.text(), data = body ? JSON.parse(body) : null
    if (!r.ok) throw Object.assign(new Error(data?.message ?? 'error'), { server: true })
    return data
  } finally { clearTimeout(t) }
}

/** Calls `fn` again `ms` after it finishes, for ever; at once when the page comes back to view. */
export function every(ms, fn) {
  let t, busy = false
  const run = async () => { if (busy) return; busy = true; clearTimeout(t); try { await fn() } finally { busy = false; t = setTimeout(run, ms) } }
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && run())
  addEventListener('online', run)
  run()
  return run
}

export const store = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem('frasco-' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('frasco-' + k, JSON.stringify(v)) } catch { /* private window */ } },
}

/** The presenter's key travels once in the link, after #k=, and stays in this browser. */
export function key() {
  const m = /^#k=(.+)$/.exec(location.hash)
  if (m) { store.set('key', decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname) }
  return store.get('key')
}
