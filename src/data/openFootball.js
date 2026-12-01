import { verifiedScores2025 } from './verifiedScores2025.js'

export const DEFAULT_SEASON = '2025-26'
export const SEASONS = [DEFAULT_SEASON, '2024-25']

export function resolveSeason(value) {
  return SEASONS.includes(value) ? value : DEFAULT_SEASON
}

export function seasonMatchesQuery(season) {
  return {
    queryKey: ['matches', season],
    queryFn: ({ signal }) => fetchSeasonMatches(season, signal),
    staleTime: 5 * 60 * 1000,
    retry: false,
  }
}

const clubIds = new Map([
  ['Sporting Clube de Portugal', 'sporting'],
  ['Sport Lisboa e Benfica', 'benfica'],
])

function normalizeClub(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  const id = clubIds.get(name) ?? name.toLowerCase().normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  if (!id) throw new Error('Invalid club name')
  return { id, name }
}

function normalizeMatch(match) {
  const round = typeof match?.round === 'string' && /^Matchday ([1-9]\d?)$/.exec(match.round)
  const date = match?.date
  const score = match?.score?.ft ?? null
  if (!round || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || !new Date(date).toISOString().startsWith(date)) {
    throw new Error('Invalid matchday or date')
  }
  if (score !== null && (!Array.isArray(score) || score.length !== 2 ||
      !score.every(goals => Number.isSafeInteger(goals) && goals >= 0))) {
    throw new Error('Invalid final score')
  }

  return {
    round: Number(round[1]),
    date,
    home: normalizeClub(match.team1),
    away: normalizeClub(match.team2),
    score,
  }
}

export function normalizeMatches(data) {
  if (!Array.isArray(data?.matches)) throw new Error('Invalid match list')

  return data.matches.map(normalizeMatch)
    .sort((a, b) => a.round - b.round || a.date.localeCompare(b.date))
}

export async function fetchSeasonMatches(season, signal) {
  if (!SEASONS.includes(season)) throw new Error('Unsupported season')

  const url = `https://raw.githubusercontent.com/openfootball/football.json/master/${season}/pt.1.json`
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`OpenFootball HTTP ${response.status}`)

  const matches = normalizeMatches(await response.json())
  if (season !== '2025-26') return matches

  return matches.map(match => {
    const key = `${match.date}|${match.home.id}|${match.away.id}`
    const score = verifiedScores2025.get(key)
    return score ? { ...match, score } : match
  })
}
