// The published site as the whole-game test sees it. The test ends by starting over, so it never runs on top of answers.
import { URL_BASE, ANON } from '../lib/config.js'

export async function published(url, key) {
  const call = async (fn, args = {}) => {
    const r = await fetch(`${URL_BASE}/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args),
      headers: { 'content-type': 'application/json', apikey: ANON, authorization: `Bearer ${ANON}` } })
    const body = await r.text(), data = body ? JSON.parse(body) : null
    if (!r.ok) throw new Error(data?.message ?? 'error ' + r.status)
    return data
  }
  const { answers } = await call('frasco_host', { p_key: key })
  if (answers.length) throw new Error(`there are ${answers.length} answers in the real game: start over from the control first`)
  await call('frasco_reset', { p_key: key })
  return { url, key, call, close: () => call('frasco_reset', { p_key: key }) }
}
