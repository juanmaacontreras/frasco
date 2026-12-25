// The numbers of the game. Pure functions, tested in tests/juego.test.mjs.
export const fmt = n => Math.round(n).toLocaleString('es-AR')
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

export function names(list, max = 3) {
  const n = list.map(x => x.name)
  if (n.length > max) return `${n.slice(0, max - 1).join(', ')} y ${n.length - max + 1} más`
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n.at(-1)}` : n[0] ?? ''
}

/** The middle number. Never the mean: one joke or typo ruins a mean. */
export function median(sorted) {
  const n = sorted.length, h = n >> 1
  return n ? (n % 2 ? sorted[h] : (sorted[h - 1] + sorted[h]) / 2) : 0
}

const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 4, 6, 8, 10].map(k => k * p).find(k => k >= v) }

export function stats(answers, real) {
  const all = answers.filter(a => a.guess > 0).sort((a, b) => a.guess - b.guess), g = all.map(a => a.guess), n = all.length
  const med = median(g), err = v => Math.abs(v - real), e = err(med)
  const errs = all.map(a => err(a.guess)), lo = Math.min(...errs)
  const near = all.filter((_, i) => errs[i] === lo), high = all.filter(a => a.guess === g.at(-1)), low = all.filter(a => a.guess === g[0])
  // people who said the same, the biggest groups first; if nobody did, the two closest to each other
  const same = [...Map.groupBy(all, a => a.guess).values()].filter(x => x.length > 1).sort((a, b) => b.length - a.length).slice(0, 6)
  let twins = same.flat()
  if (!same.length && n > 1) { let k = 1; for (let i = 2; i < n; i++) if (g[i] - g[i - 1] < g[k] - g[k - 1]) k = i; twins = [all[k - 1], all[k]] }
  // a wild number must not squash everyone else against the left edge
  const top = nice(Math.max(real * 1.2, Math.min(g.at(-1) ?? 0, Math.max(real * 3, (g[Math.floor((n - 1) * .9)] ?? 0) * 1.15))))
  return { all, g, n, med, near, high, low, same, twins, top, real, off: real ? e / real : 0,
    wins: errs.filter(x => x > e).length, ties: errs.filter(x => x === e).length, closer: errs.map(x => x <= e) }
}
