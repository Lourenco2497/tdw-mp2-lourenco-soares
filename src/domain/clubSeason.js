export function getClubSeason(matches, clubId) {
  const fixtures = matches.filter(match => match.home.id === clubId || match.away.id === clubId)
    .sort((a, b) => a.round - b.round)

  let club
  let total = 0
  const results = fixtures.map(({ round, date, home, away, score }) => {
    const isHome = home.id === clubId
    club ??= isHome ? home : away

    // The source lists home goals first. The club table always lists this club first.
    const clubScore = isHome || !score ? score : [score[1], score[0]]
    let points = null
    if (clubScore) {
      const [goalsFor, goalsAgainst] = clubScore
      points = goalsFor > goalsAgainst ? 3 : Number(goalsFor === goalsAgainst)
      total += points
    }

    return { round, date, opponent: isHome ? away : home, isHome, score: clubScore, points, total }
  })

  return { club, results, total }
}

export function getPointsTimeline(seasons) {
  const lastRound = Math.max(1, ...seasons.map(season => season.results.at(-1)?.round ?? 0))
  const maxTotal = Math.max(...seasons.map(season => season.total))
  const step = Math.max(1, Math.ceil(maxTotal / 30)) * 10

  const series = seasons.map(({ club, results, total }) => {
    const recorded = new Map(results.map(result => [result.round, result.total]))
    let points = 0
    const pointsByRound = Array.from({ length: lastRound + 1 }, (_, round) => {
      points = recorded.get(round) ?? points
      return points
    })
    return { club, total, pointsByRound }
  })

  return { lastRound, ticks: [3 * step, 2 * step, step, 0], series }
}
