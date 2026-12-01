import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { DEFAULT_SEASON, fetchSeasonMatches } from '../data/openFootball.js'
import styles from './GamesPage.module.css'

const matchDate = new Intl.DateTimeFormat('pt-PT', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

function MatchRow({ match }) {
  const { date, home, away, score } = match
  const season = `?epoca=${DEFAULT_SEASON}`

  return (
    <li className={styles.match}>
      <time dateTime={date}>{matchDate.format(new Date(date))}</time>
      <Link className={styles.home} to={`/clubes/${home.id}${season}`}>{home.name}</Link>
      <span className={score ? styles.score : styles.pendingScore}>
        {score ? score.join('–') : 'Sem resultado'}
      </span>
      <Link className={styles.away} to={`/clubes/${away.id}${season}`}>{away.name}</Link>
    </li>
  )
}

export default function GamesPage() {
  const { data: matches = [], isPending, isError, refetch } = useQuery({
    queryKey: ['matches', DEFAULT_SEASON],
    queryFn: ({ signal }) => fetchSeasonMatches(signal),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  return (
    <>
      <h1>Jogos</h1>
      <p>Arquivo de resultados da Primeira Liga portuguesa.</p>
      <section aria-labelledby="season-title">
        <h2 id="season-title">Época {DEFAULT_SEASON.replace('-', '/')}</h2>
        {isPending && <p role="status">A carregar os jogos…</p>}
        {isError && (
          <div className={styles.error}>
            <p role="alert">Não foi possível carregar os jogos.</p>
            <button type="button" onClick={() => refetch()}>Tentar novamente</button>
          </div>
        )}
        {!isPending && !isError && matches.length === 0 && (
          <p role="status">Não há jogos disponíveis para esta época.</p>
        )}
        {[...Map.groupBy(matches, match => match.round)].map(([round, games]) => (
          <div className={styles.matchday} key={round}>
            <h3>Jornada {round}</h3>
            <ul className={styles.matches} role="list">
              {games.map(match => (
                <MatchRow key={`${match.home.id}-${match.away.id}`} match={match} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  )
}
