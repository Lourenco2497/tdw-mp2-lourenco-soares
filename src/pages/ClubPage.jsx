import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams, useSearchParams } from 'react-router'
import ClubBadge from '../components/ClubBadge.jsx'
import MatchDate from '../components/MatchDate.jsx'
import PointsChart from '../components/PointsChart.jsx'
import { resolveSeason, seasonMatchesQuery } from '../data/openFootball.js'
import { getClubSeason, getSeasonSummary } from '../domain/clubSeason.js'
import styles from './ClubPage.module.css'

function ClubSeasonSummary({ results }) {
  const { played, wins, draws, losses, goalsFor, goalsAgainst } = getSeasonSummary(results)
  const stats = [
    ['Vitórias', wins, styles.wins],
    ['Empates', draws, styles.draws],
    ['Derrotas', losses, styles.losses],
    ['Jogos disputados', played],
    ['Golos marcados', goalsFor],
    ['Golos sofridos', goalsAgainst],
  ]

  return (
    <section aria-labelledby="summary-title">
      <h2 id="summary-title">Resumo da época</h2>
      <dl className={styles.seasonStats}>
        {stats.map(([label, value, className]) => (
          <div key={label} className={className}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function ClubResults({ results, season }) {
  return (
    <table className={styles.results} aria-labelledby="results-title">
      <thead>
        <tr>
          <th scope="col">Jornada</th>
          <th scope="col">Adversário</th>
          <th scope="col">Resultado</th>
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        {results.map(({ round, date, opponent, isHome, score, points, total }) => (
          <tr key={`${round}-${opponent.id}-${isHome}`}>
            <th scope="row">
              {round}
              <MatchDate date={date} />
            </th>
            <td>
              <Link className={styles.opponent} to={`/clubes/${opponent.id}?epoca=${season}`}>
                <ClubBadge clubId={opponent.id} size={20} />
                <span>{opponent.name}</span>
              </Link>
              <small>{isHome ? 'Casa' : 'Fora'}</small>
            </td>
            <td>
              {score ? <><strong>{score.join('–')}</strong><small>+{points} pts</small></> : <small>Sem resultado</small>}
            </td>
            <td>{total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function ClubPage() {
  const { clube: clubId } = useParams()
  const [params, setParams] = useSearchParams()
  const season = resolveSeason(params.get('epoca'))
  const { data: matches, isPending, isError, refetch } = useQuery(seasonMatchesQuery(season))
  const primary = getClubSeason(matches ?? [], clubId)
  const { club, results, total } = primary

  const otherClubs = new Map()
  for (const { home, away } of matches ?? []) {
    otherClubs.set(home.id, home.name)
    otherClubs.set(away.id, away.name)
  }
  otherClubs.delete(clubId)
  const sortedClubs = [...otherClubs].sort(([, a], [, b]) => a.localeCompare(b, 'pt-PT'))
  const comparisonParam = params.get('comparar')
  const comparisonId = otherClubs.has(comparisonParam) ? comparisonParam : ''
  const comparison = comparisonId ? getClubSeason(matches, comparisonId) : null

  useEffect(() => {
    if (!matches || comparisonId || !params.has('comparar')) return
    const next = new URLSearchParams(params)
    next.delete('comparar')
    setParams(next, { replace: true })
  }, [matches, comparisonId, params, setParams])

  function updateComparison(id) {
    const next = new URLSearchParams(params)
    next.set('epoca', season)
    if (id) next.set('comparar', id)
    else next.delete('comparar')
    setParams(next)
  }

  return (
    <>
      <Link className={styles.back} to={`/jogos?epoca=${season}`}>Voltar aos jogos</Link>
      <h1 className={styles.clubHeading}>
        {club && <ClubBadge clubId={club.id} size={56} loading="eager" />}
        <span>{club?.name ?? 'Ficha de clube'}</span>
      </h1>
      <p>Primeira Liga · Época {season.replace('-', '/')}</p>
      {isPending && <p role="status">A carregar a ficha do clube…</p>}
      {isError && (
        <div className="query-error">
          <p role="alert">Não foi possível carregar a ficha do clube.</p>
          <button type="button" onClick={() => refetch()}>Tentar novamente</button>
        </div>
      )}
      {!isPending && !isError && !club && (
        <p role="status">
          {matches.length ? 'Este clube não foi encontrado nesta época.' : 'Não há jogos disponíveis para esta época.'}
        </p>
      )}
      {club && (
        <>
          <ClubSeasonSummary results={results} />
          <section aria-labelledby="points-title">
            <div className={styles.pointsHeading}>
              <h2 id="points-title">Evolução de pontos</h2>
              {!comparison && <p><strong>{total}</strong> pontos em campo</p>}
            </div>
            {sortedClubs.length > 0 && (
              <label className={styles.comparisonPicker}>
                Comparar com
                <select value={comparisonId} onChange={event => updateComparison(event.target.value)}>
                  <option value="">Sem comparação</option>
                  {sortedClubs.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
            )}
            <PointsChart key={`${clubId}-${season}`} seasons={comparison ? [primary, comparison] : [primary]} />
          </section>
          <section aria-labelledby="results-title">
            <h2 id="results-title">Resultados e pontos</h2>
            <p>O marcador apresenta primeiro os golos do clube. A coluna Total mostra os pontos acumulados.</p>
            <ClubResults results={results} season={season} />
          </section>
        </>
      )}
    </>
  )
}
