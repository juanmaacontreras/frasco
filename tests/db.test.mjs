import test from 'node:test'
import assert from 'node:assert/strict'
import { serve } from './server.mjs'

test('what a phone can and cannot do', async t => {
  const s = await serve(), k = s.key; t.after(s.close)
  assert.deepEqual(await s.call('frasco_state'), { phase: 'number', game: 1 })
  await s.call('frasco_number', { p_device: 'device-aaa', p_name: ' Sofi ', p_guess: 300 })
  await s.call('frasco_number', { p_device: 'device-aaa', p_name: 'Sofi', p_guess: 315 })
  let h = await s.call('frasco_host', { p_key: k })
  assert.equal(h.answers.length, 1); assert.deepEqual([h.answers[0].name, h.answers[0].guess], ['Sofi', 315])
  for (const bad of [{ p_guess: 0 }, { p_guess: -3 }, { p_guess: 2000000 }, { p_guess: null }, { p_name: '  ' }, { p_device: 'x' }])
    await assert.rejects(s.call('frasco_number', { p_device: 'device-bbb', p_name: 'Leo', p_guess: 5, ...bad }))
  await assert.rejects(s.call('frasco_word', { p_device: 'device-aaa', p_word: 'antes de tiempo' }), /closed/)
  for (const q of ['select * from frasco_answers', 'select key_hash from frasco_game', 'delete from frasco_answers',
    "update frasco_game set real_count = 1", "select frasco_key('x')"]) await assert.rejects(s.db.query(q), /permission denied/)
  for (const [f, a] of [['host', {}], ['go', { p_slide: 1, p_step: 0, p_phase: 'wait' }], ['real', { p_real: 3 }], ['reset', {}],
    ['add', { p_name: 'x', p_guess: 3 }], ['hide', { p_id: 'device-aaa', p_what: 'guess', p_hide: true }]])
    await assert.rejects(s.call('frasco_' + f, { p_key: 'otra', ...a }), /forbidden/)
})

test('the presenter runs a whole game', async t => {
  const s = await serve(), p_key = s.key; t.after(s.close)
  await s.call('frasco_real', { p_key, p_real: 312 })
  await s.call('frasco_number', { p_device: 'device-aaa', p_name: 'Sofi', p_guess: 315 })
  await s.call('frasco_add', { p_key, p_name: 'Caro', p_guess: 420 })
  assert.equal(await s.call('frasco_go', { p_key, p_slide: 2, p_step: 1, p_phase: 'wait' }), 1)
  await assert.rejects(s.call('frasco_number', { p_device: 'device-ccc', p_name: 'Tarde', p_guess: 312 }), /closed/)
  await s.call('frasco_hide', { p_key, p_id: 'device-aaa', p_what: 'guess', p_hide: true })
  await s.call('frasco_go', { p_key, p_slide: 11, p_step: 0, p_phase: 'word' })
  await s.call('frasco_word', { p_device: 'device-aaa', p_word: 'Que los escuchen' })
  await s.call('frasco_word', { p_device: 'device-new', p_word: 'Jugar más' })
  const h = await s.call('frasco_host', { p_key })
  assert.deepEqual([h.slide, h.step, h.rev, h.real, h.answers.length], [11, 0, 2, 312, 3])
  assert.ok(h.answers.find(a => a.id === 'device-aaa').noGuess)
  await s.call('frasco_reset', { p_key })
  assert.deepEqual(await s.call('frasco_state'), { phase: 'number', game: 2 })
  const r = await s.call('frasco_host', { p_key }); assert.deepEqual([r.answers.length, r.real, r.slide, r.game], [0, null, 0, 2])
})
