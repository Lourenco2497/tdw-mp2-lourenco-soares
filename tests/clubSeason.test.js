import assert from 'node:assert/strict'
import test from 'node:test'
import { getClubSeason, getPointsTimeline, getSeasonSummary } from '../src/domain/clubSeason.js'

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

test('aligns the clubs by official matchday and carries points across gaps', () => {
  const first = { club, results: [{ round: 1, total: 3 }, { round: 4, total: 4 }], total: 4 }
  const second = { club: opponent, results: [{ round: 2, total: 3 }, { round: 3, total: 6 }], total: 6 }
  const { lastRound, series } = getPointsTimeline([first, second])

  assert.equal(lastRound, 4)
  assert.deepEqual(series.map(team => team.pointsByRound), [[0, 3, 3, 3, 4], [0, 0, 3, 6, 6]])
})

test('sizes the chart to the highest total regardless of selection order', () => {
  const first = { club, results: [{ round: 34, total: 29 }], total: 29 }
  const second = { club: opponent, results: [{ round: 34, total: 82 }], total: 82 }

  assert.deepEqual(getPointsTimeline([first]).ticks, [30, 20, 10, 0])
  assert.deepEqual(getPointsTimeline([first, second]).ticks, [90, 60, 30, 0])
  assert.deepEqual(getPointsTimeline([second, first]).ticks, [90, 60, 30, 0])
})

test('summarizes completed matches from the club perspective, including a goalless draw', () => {
  const { results } = getClubSeason([
    { round: 1, home: opponent, away: club, score: [1, 3] },
    { round: 2, home: club, away: opponent, score: [0, 0] },
    { round: 3, home: club, away: opponent, score: [0, 2] },
    { round: 4, home: club, away: opponent, score: null },
  ], club.id)

  assert.deepEqual(getSeasonSummary(results), {
    played: 3, wins: 1, draws: 1, losses: 1, goalsFor: 3, goalsAgainst: 3,
  })
  assert.deepEqual(getSeasonSummary([results[3]]), {
    played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0,
  })
})
