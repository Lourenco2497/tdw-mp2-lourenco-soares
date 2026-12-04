import { getPointsTimeline } from '../domain/clubSeason.js'
import ClubBadge from './ClubBadge.jsx'
import styles from './PointsChart.module.css'

export default function PointsChart({ seasons }) {
  const { lastRound, ticks, series } = getPointsTimeline(seasons)
  const toY = points => 100 - 100 * points / ticks[0]
  const comparing = series.length > 1

  return (
    <>
      <figure className={styles.figure}>
        {comparing && (
          <ul className={styles.legend} role="list">
            {series.map(({ club, total }) => (
              <li key={club.id}>
                <span className={styles.swatch} aria-hidden="true" />
                <ClubBadge clubId={club.id} size={20} />
                <span>{club.name} <strong>· {total} pts</strong></span>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.chart} aria-hidden="true">
          <div className={styles.axisY}>
            {ticks.map(tick => <span key={tick}>{tick}</span>)}
          </div>
          <svg className={styles.plot} viewBox="0 0 100 100" preserveAspectRatio="none">
            {ticks.map(tick => (
              <line key={tick} x1={0} x2={100} y1={toY(tick)} y2={toY(tick)} vectorEffect="non-scaling-stroke" />
            ))}
            {series.map(({ club, pointsByRound }) => (
              <polyline
                key={club.id}
                points={pointsByRound.map((points, round) => `${100 * round / lastRound},${toY(points)}`).join(' ')}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          <div className={styles.axisX}>
            <span>Início</span>
            <span>Jornada {lastRound}</span>
          </div>
        </div>
        <figcaption>O gráfico segue a jornada oficial. Jogos sem resultado final ficam com o total anterior.</figcaption>
      </figure>
      {comparing && (
        <details className={styles.details}>
          <summary>Ver pontos por jornada</summary>
          <table aria-label="Pontos acumulados por jornada">
            <thead>
              <tr>
                <th scope="col">Jornada</th>
                {series.map(({ club }) => <th key={club.id} scope="col">{club.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: lastRound }, (_, index) => {
                const round = index + 1
                return (
                  <tr key={round}>
                    <th scope="row">{round}</th>
                    {series.map(({ club, pointsByRound }) => <td key={club.id}>{pointsByRound[round]}</td>)}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </details>
      )}
    </>
  )
}
