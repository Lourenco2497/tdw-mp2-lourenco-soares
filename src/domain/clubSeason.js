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
