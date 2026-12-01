import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchSeasonMatches, normalizeMatches } from '../src/data/openFootball.js'

const match = {
  round: 'Matchday 1',
  date: '2025-08-08',
  team1: 'Casa Pia AC',
  team2: 'Sporting Clube de Portugal',
  score: { ft: [0, 2], ht: [0, 1] },
}

test('normalizes and sorts results by official matchday, then by date', () => {
  const [first, second, tenth] = normalizeMatches({
    matches: [
      { ...match, round: 'Matchday 10', date: '2025-10-25' },
      { ...match, date: '2025-08-09', team2: 'Vitória Guimarães' },
      match,
    ],
  })

  assert.deepEqual([first.round, second.round, tenth.round], [1, 1, 10])
  assert.equal(first.date, '2025-08-08')
  assert.deepEqual(first.score, [0, 2])
  assert.deepEqual(first.away, { id: 'sporting', name: 'Sporting Clube de Portugal' })
  assert.equal(second.away.id, 'vitoria-guimaraes')
})

test('accepts an empty fixture list and matches without a final score', () => {
  assert.deepEqual(normalizeMatches({ matches: [] }), [])
  assert.equal(normalizeMatches({ matches: [{ ...match, score: { ht: [0, 0] } }] })[0].score, null)
})

test('rejects malformed payloads instead of reporting an empty season', () => {
  assert.throws(() => normalizeMatches({ matches: {} }))
  for (const invalid of [
    { ...match, round: 'Jornada 1' },
    { ...match, date: '2025-02-31' },
    { ...match, team1: '' },
    { ...match, score: { ft: ['0', -2] } },
  ]) {
    assert.throws(() => normalizeMatches({ matches: [invalid] }))
  }
})

test('only requests the selected season when it is supported', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ matches: [] }),
  }))
  const { signal } = new AbortController()

  assert.deepEqual(await fetchSeasonMatches('2024-25', signal), [])
  assert.deepEqual(fetch.mock.calls[0].arguments, [
    'https://raw.githubusercontent.com/openfootball/football.json/master/2024-25/pt.1.json',
    { signal },
  ])
  await assert.rejects(() => fetchSeasonMatches('../2025-26', signal), /Unsupported season/)
  assert.equal(fetch.mock.callCount(), 1)
})

test('applies verified 2025/26 scores only to the matching fixtures', async t => {
  const missing = {
    round: 'Matchday 16',
    date: '2025-12-28',
    team1: 'Casa Pia AC',
    team2: 'Vitória Guimarães',
  }
  const incorrect = {
    round: 'Matchday 34',
    date: '2026-05-16',
    team1: 'Casa Pia AC',
    team2: 'Rio Ave FC',
    score: { ft: [2, 1] },
  }
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({
      matches: [match, missing, { ...missing, team2: 'FC Porto' }, incorrect],
    }),
  }))

  const scores = async season => (await fetchSeasonMatches(season)).map(game => game.score)
  assert.deepEqual(await scores('2025-26'), [[0, 2], [0, 0], null, [1, 1]])
  assert.deepEqual(await scores('2024-25'), [[0, 2], null, null, [2, 1]])
})
