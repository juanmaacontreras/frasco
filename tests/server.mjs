// The site and its database on this computer, for `npm run dev` and the tests: PGlite runs the real db/frasco.sql.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { extname, join, normalize } from 'node:path'
import { PGlite } from '@electric-sql/pglite'

const ROOT = new URL('..', import.meta.url).pathname
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }

export async function serve({ port = 0, key = 'prueba-local' } = {}) {
  const db = new PGlite()
  await db.exec('create role anon; create role authenticated;')
  const sql = await readFile(ROOT + 'db/frasco.sql', 'utf8')
  await db.exec(sql); await db.exec(sql) // it has to be safe to run twice
  await db.query('insert into frasco_game (key_hash) values ($1)', [createHash('sha256').update(key).digest('hex')])
  await db.exec('set role anon')
  const call = (fn, args = {}) => {
    const names = Object.keys(args)
    if (![fn, ...names].every(s => /^[a-z_]+$/.test(s))) throw new Error('bad name')
    return db.query(`select public.${fn}(${names.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`, Object.values(args)).then(q => q.rows[0].r)
  }
  const net = { down: false } // tests turn the "internet" off
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (path.startsWith('/rest/v1/rpc/')) {
      if (net.down) return req.socket.destroy()
      let body = ''; for await (const c of req) body += c
      const send = (code, v) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(v ?? null)) }
      try { send(200, await call(path.slice(13), JSON.parse(body || '{}'))) } catch (e) { send(400, { message: e.message }) }
      return
    }
    if (path === '/lib/config.js') { res.writeHead(200, { 'content-type': MIME['.js'] }); return res.end("export const URL_BASE = ''\nexport const ANON = 'local'\n") }
    const file = join(ROOT, normalize(path.endsWith('/') ? path + 'index.html' : path))
    try { const data = await readFile(file); res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }); res.end(data) }
    catch { res.writeHead(404); res.end() }
  })
  await new Promise(r => server.listen(port, '127.0.0.1', r))
  return { url: `http://localhost:${server.address().port}/`, key, call, db, net, close: async () => { server.closeAllConnections(); server.close(); await db.close() } }
}

if (import.meta.filename === process.argv[1]) {
  const s = await serve({ port: 4173 })
  console.log(`celulares  ${s.url}\npantalla   ${s.url}pantalla.html#k=${s.key}\ncontrol    ${s.url}control.html#k=${s.key}`)
}
