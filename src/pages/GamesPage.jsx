import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { DEFAULT_SEASON, SEASONS, fetchSeasonMatches } from '../data/openFootball.js'
import styles from './GamesPage.module.css'

const matchDate = new Intl.DateTimeFormat('pt-PT', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

function MatchRow({ match, season }) {
  const { date, home, away, score } = match

  return (
    <li className={styles.match}>
      <time dateTime={date}>{matchDate.format(new Date(date))}</time>
      <Link className={styles.home} to={`/clubes/${home.id}?epoca=${season}`}>{home.name}</Link>
      <span className={score ? styles.score : styles.pendingScore}>
        {score ? score.join('–') : 'Sem resultado'}
      </span>
      <Link className={styles.away} to={`/clubes/${away.id}?epoca=${season}`}>{away.name}</Link>
    </li>
  )
}

export default function GamesPage() {
  const [params, setParams] = useSearchParams()
  const seasonParam = params.get('epoca')
  const roundParam = params.get('jornada')
  const clubParam = params.get('clube')
  const season = SEASONS.includes(seasonParam) ? seasonParam : DEFAULT_SEASON
  const { data: matches, isPending, isError, refetch } = useQuery({
    queryKey: ['matches', season],
    queryFn: ({ signal }) => fetchSeasonMatches(season, signal),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  const rounds = new Set()
  const clubs = new Map()
  for (const match of matches ?? []) {
    rounds.add(String(match.round))
    clubs.set(match.home.id, match.home.name)
    clubs.set(match.away.id, match.away.name)
  }
  const round = rounds.has(roundParam) ? roundParam : ''
  const club = clubs.has(clubParam) ? clubParam : ''
  const sortedClubs = [...clubs].sort(([, a], [, b]) => a.localeCompare(b, 'pt-PT'))
  const visibleMatches = (matches ?? []).filter(match =>
    (!round || String(match.round) === round) &&
    (!club || match.home.id === club || match.away.id === club),
  )

  useEffect(() => {
    const next = new URLSearchParams(params)
    if (seasonParam !== season) next.delete('epoca')
    // Keep filters until the selected season can confirm which ones are valid.
    if (matches && !round) next.delete('jornada')
    if (matches && !club) next.delete('clube')
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
  }, [params, setParams, seasonParam, season, matches, round, club])

  function updateFilter(key, value) {
    const next = new URLSearchParams(params)
    if (!next.has('epoca')) next.set('epoca', season)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  return (
    <>
      <h1>Jogos</h1>
      <p>Arquivo de resultados da Primeira Liga portuguesa.</p>
      <div className={styles.filters}>
        <label>
          Época
          <select value={season} onChange={event => updateFilter('epoca', event.target.value)}>
            {SEASONS.map(value => <option key={value} value={value}>{value.replace('-', '/')}</option>)}
          </select>
        </label>
        <label>
          Jornada
          <select value={round} disabled={!rounds.size} onChange={event => updateFilter('jornada', event.target.value)}>
            <option value="">Todas</option>
            {[...rounds].map(value => <option key={value} value={value}>Jornada {value}</option>)}
          </select>
        </label>
        <label>
          Clube
          <select value={club} disabled={!clubs.size} onChange={event => updateFilter('clube', event.target.value)}>
            <option value="">Todos os clubes</option>
            {sortedClubs.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>
      <section aria-labelledby="season-title">
        <h2 id="season-title">Época {season.replace('-', '/')}</h2>
        {isPending && <p role="status">A carregar os jogos…</p>}
        {isError && (
          <div className={styles.error}>
            <p role="alert">Não foi possível carregar os jogos.</p>
            <button type="button" onClick={() => refetch()}>Tentar novamente</button>
          </div>
        )}
        {!isPending && !isError && visibleMatches.length === 0 && (
          <p role="status">
            {matches.length
              ? 'Não há jogos para os filtros selecionados.'
              : 'Não há jogos disponíveis para esta época.'}
          </p>
        )}
        {[...Map.groupBy(visibleMatches, match => match.round)].map(([matchday, games]) => (
          <div className={styles.matchday} key={matchday}>
            <h3>Jornada {matchday}</h3>
            <ul className={styles.matches} role="list">
              {games.map(match => (
                <MatchRow key={`${match.home.id}-${match.away.id}`} match={match} season={season} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  )
}
