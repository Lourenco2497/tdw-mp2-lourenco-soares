import { useQuery } from '@tanstack/react-query'
import { Link, useParams, useSearchParams } from 'react-router'
import MatchDate from '../components/MatchDate.jsx'
import { resolveSeason, seasonMatchesQuery } from '../data/openFootball.js'
import { getClubSeason } from '../domain/clubSeason.js'
import styles from './ClubPage.module.css'

function PointsChart({ results, total }) {
  const lastRound = results.at(-1).round
  const tickStep = Math.max(1, Math.ceil(total / 30)) * 10
  const scaleMax = tickStep * 3
  const ticks = [scaleMax, tickStep * 2, tickStep, 0]
  const toY = points => 100 - 100 * points / scaleMax
  const line = results.map(result => `${100 * result.round / lastRound},${toY(result.total)}`)

  return (
    <figure className={styles.figure}>
      <div className={styles.chart} aria-hidden="true">
        <div className={styles.axisY}>
          {ticks.map(tick => <span key={tick}>{tick}</span>)}
        </div>
        <svg className={styles.plot} viewBox="0 0 100 100" preserveAspectRatio="none">
          {ticks.map(tick => (
            <line key={tick} x1={0} x2={100} y1={toY(tick)} y2={toY(tick)} vectorEffect="non-scaling-stroke" />
          ))}
          <polyline points={['0,100', ...line].join(' ')} vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={styles.axisX}>
          <span>Início</span>
          <span>Jornada {lastRound}</span>
        </div>
      </div>
      <figcaption>O gráfico segue a jornada oficial. Jogos sem resultado final ficam com o total anterior.</figcaption>
    </figure>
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
              <Link to={`/clubes/${opponent.id}?epoca=${season}`}>{opponent.name}</Link>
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
  const [params] = useSearchParams()
  const season = resolveSeason(params.get('epoca'))
  const { data: matches, isPending, isError, refetch } = useQuery(seasonMatchesQuery(season))
  const { club, results, total } = getClubSeason(matches ?? [], clubId)

  return (
    <>
      <Link className={styles.back} to={`/jogos?epoca=${season}`}>Voltar aos jogos</Link>
      <h1>{club?.name ?? 'Ficha de clube'}</h1>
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
          <section aria-labelledby="points-title">
            <div className={styles.pointsHeading}>
              <h2 id="points-title">Evolução de pontos</h2>
              <p><strong>{total}</strong> pontos em campo</p>
            </div>
            <PointsChart results={results} total={total} />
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
