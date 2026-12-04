import { getClubSeason, getSeasonSummary } from './clubSeason.js'

export function getFinalStandings(matches, teams) {
  const rows = []
  const expectedGames = (teams.length - 1) * 2

  for (const [clubId, points] of teams) {
    const { club, results } = getClubSeason(matches, clubId)
    const summary = getSeasonSummary(results)
    if (summary.played !== expectedGames || !club) return null

    rows.push({
      position: rows.length + 1,
      club,
      points,
      goalDifference: summary.goalsFor - summary.goalsAgainst,
      ...summary,
    })
  }

  return rows
}
