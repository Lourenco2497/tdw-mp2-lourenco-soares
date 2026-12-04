import { useState } from 'react'
import { getPointsTimeline } from '../domain/clubSeason.js'
import ClubBadge from './ClubBadge.jsx'
import MatchDate from './MatchDate.jsx'
import styles from './PointsChart.module.css'

export default function PointsChart({ seasons }) {
  const { lastRound, ticks, series } = getPointsTimeline(seasons)
  const [selectedRound, setSelectedRound] = useState(lastRound)
  const round = Math.min(selectedRound, lastRound)
  const toX = round => 100 * round / lastRound
  const toY = points => 100 - 100 * points / ticks[0]
  const comparing = series.length > 1

  function selectRoundOnPlot(event) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const nearest = Math.round((event.clientX - left) * lastRound / width)
    setSelectedRound(Math.max(1, Math.min(lastRound, nearest)))
  }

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
          <div className={styles.plotArea}>
            <svg className={styles.plot} viewBox="0 0 100 100" preserveAspectRatio="none" onClick={selectRoundOnPlot}>
              <rect className={styles.hitArea} width={100} height={100} />
              {ticks.map(tick => (
                <line key={tick} x1={0} x2={100} y1={toY(tick)} y2={toY(tick)} vectorEffect="non-scaling-stroke" />
              ))}
              <line className={styles.marker} x1={toX(round)} x2={toX(round)} y1={0} y2={100} vectorEffect="non-scaling-stroke" />
              {series.map(({ club, pointsByRound }) => (
                <polyline
                  key={club.id}
                  points={pointsByRound.map((points, round) => `${toX(round)},${toY(points)}`).join(' ')}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            {series.map(({ club, pointsByRound }) => (
              <span
                className={styles.dot}
                key={club.id}
                style={{ left: `${toX(round)}%`, top: `${toY(pointsByRound[round])}%` }}
              />
            ))}
          </div>
          <div className={styles.axisX}>
            <span>Início</span>
            <span>Jornada {lastRound}</span>
          </div>
        </div>
        <label className={styles.roundPicker}>
          Jornada selecionada <strong>{round}</strong>
          <input
            type="range"
            min={1}
            max={lastRound}
            value={round}
            aria-label="Jornada selecionada"
            aria-valuetext={`Jornada ${round}`}
            onChange={event => setSelectedRound(Number(event.target.value))}
          />
        </label>
        <ul className={styles.roundDetails} role="list" aria-label={`Detalhes da jornada ${round}`} aria-live="polite" aria-atomic="true">
          {series.map(({ club, pointsByRound }, index) => {
            const result = seasons[index].results.find(result => result.round === round)

            return (
              <li key={club.id}>
                <div className={styles.roundClub}>
                  <ClubBadge clubId={club.id} size={20} />
                  <strong>{club.name}</strong>
                </div>
                <strong className={styles.roundTotal}>{pointsByRound[round]} pts acumulados</strong>
                <div className={styles.roundMatch}>
                  {result ? (
                    <>
                      <MatchDate date={result.date} /> · {result.isHome ? 'Casa' : 'Fora'} · {result.opponent.name}{' '}
                      <span className={styles.roundScore}>
                        {result.score ? `${result.score.join('–')} · +${result.points} pts` : 'Sem resultado final'}
                      </span>
                    </>
                  ) : 'Sem jogo registado nesta jornada'}
                </div>
              </li>
            )
          })}
        </ul>
        <figcaption>O gráfico segue a jornada oficial. O marcador apresenta primeiro os golos do clube. Jogos sem resultado final ficam com o total anterior.</figcaption>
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
