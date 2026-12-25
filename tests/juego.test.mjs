import test from 'node:test'
import assert from 'node:assert/strict'
import { stats, median, names, esc } from '../lib/juego.js'
const A = (...g) => g.map((guess, i) => ({ name: 'P' + i, guess }))

test('the middle number, even and odd', () => {
  assert.equal(median([1, 2, 9]), 2); assert.equal(median([1, 2, 4, 9]), 3); assert.equal(median([]), 0)
})
test('closest, highest, lowest and equal, with ties', () => {
  const s = stats(A(300, 324, 900, 100, 900), 312)
  assert.deepEqual(s.near.map(x => x.guess), [300, 324]); assert.deepEqual([s.high.length, s.high[0].guess, s.low[0].guess], [2, 900, 100]); assert.deepEqual(s.twins.map(x => x.name), ['P2', 'P4'])
})
test('nobody said the same: the two closest to each other', () => {
  const s = stats(A(100, 250, 255, 400), 312)
  assert.equal(s.same.length, 0); assert.deepEqual(s.twins.map(x => x.guess), [250, 255])
})
test('several groups said the same: all of them, the biggest first', () => {
  const s = stats(A(300, 250, 300, 500, 250, 300, 410), 312)
  assert.deepEqual(s.same.map(x => [x[0].guess, x.length]), [[300, 3], [250, 2]]); assert.equal(s.twins.length, 5)
})
test('a wild number does not squash the axis', () => {
  assert.ok(stats(A(200, 250, 300, 350, 400, 420, 430, 440, 450, 1000000), 312).top <= 1000)
})
test('the promise of the talk: the group beats or ties at least half, whatever people answer', () => {
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let k = 0; k < 20000; k++) {
    const n = 1 + Math.floor(rnd() * 32), real = 1 + Math.floor(rnd() * 900)
    const s = stats(A(...Array.from({ length: n }, () => rnd() < .05 ? 1000000 : 1 + Math.floor(rnd() ** 2 * 1500))), real)
    assert.ok((s.wins + s.ties) * 2 >= n, JSON.stringify(s.g) + real)
  }
})
test('no answers, one answer, no real number', () => {
  for (const [a, r] of [[[], 312], [A(5), 312], [A(5, 6), null], [[], null]]) assert.doesNotThrow(() => stats(a, r))
})
test('names', () => {
  const N = (...x) => x.map(name => ({ name }))
  assert.equal(names(N('Sofi')), 'Sofi'); assert.equal(names(N('Sofi', 'Leo')), 'Sofi y Leo')
  assert.equal(names(N('a', 'b', 'c', 'd', 'e')), 'a, b y 3 más'); assert.equal(esc('<b>'), '&#60;b&#62;')
})
