import assert from 'node:assert/strict'
import test from 'node:test'
import { getClubSeason } from '../src/domain/clubSeason.js'

const club = { id: 'sporting', name: 'Sporting Clube de Portugal' }
const opponent = { id: 'benfica', name: 'Sport Lisboa e Benfica' }

test('awards 3, 1 or 0 points from the club perspective in official matchday order', () => {
  const { club: found, results, total } = getClubSeason([
    { round: 2, date: '2025-08-16', home: club, away: opponent, score: [1, 1] },
    { round: 1, date: '2025-09-10', home: opponent, away: club, score: [0, 2] },
    { round: 3, date: '2025-08-23', home: club, away: opponent, score: [0, 1] },
  ], club.id)

  assert.equal(found, club)
  assert.deepEqual(results.map(result => result.round), [1, 2, 3])
  assert.deepEqual(results.map(result => result.points), [3, 1, 0])
  assert.deepEqual(results.map(result => result.total), [3, 4, 4])
  assert.deepEqual(results[0].score, [2, 0])
  assert.equal(results[0].isHome, false)
  assert.equal(total, 4)
})

test('preserves fixtures without a final score without adding points', () => {
  const { results, total } = getClubSeason([
    { round: 1, home: club, away: opponent, score: [2, 0] },
    { round: 2, home: opponent, away: club, score: null },
    { round: 3, home: opponent, away: club, score: [0, 0] },
  ], club.id)

  assert.equal(results[1].score, null)
  assert.equal(results[1].points, null)
  assert.deepEqual(results.map(result => result.total), [3, 3, 4])
  assert.equal(total, 4)
})

test('ignores other fixtures and reports a club absent from the season', () => {
  const match = { round: 1, home: club, away: opponent, score: [2, 0] }

  assert.deepEqual(getClubSeason([match], 'fc-alverca'), { club: undefined, results: [], total: 0 })
  assert.deepEqual(getClubSeason([match], club.id).results[0].opponent, opponent)
})
