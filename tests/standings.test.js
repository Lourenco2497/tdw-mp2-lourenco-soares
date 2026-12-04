import assert from 'node:assert/strict'
import test from 'node:test'
import { getFinalStandings } from '../src/domain/standings.js'

const home = { id: 'a', name: 'Clube A' }
const away = { id: 'b', name: 'Clube B' }
const teams = [['a', 3], ['b', 3]]
const fixtures = [
  { round: 1, home, away, score: [1, 0] },
  { round: 2, home: away, away: home, score: [3, 0] },
]

test('preserves the official order when goal difference would sort tied clubs differently', () => {
  const rows = getFinalStandings(fixtures, teams)
  assert.deepEqual(rows.map(row => [row.position, row.club.id, row.points, row.goalDifference]), [
    [1, 'a', 3, -2],
    [2, 'b', 3, 2],
  ])
  assert.equal(getFinalStandings(fixtures, [['a', 2], ['b', 3]])[0].points, 2)
})

test('does not present partial results as a final table', () => {
  assert.equal(getFinalStandings([fixtures[0], { ...fixtures[1], score: null }], teams), null)
})
