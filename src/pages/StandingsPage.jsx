import { Link, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import ClubBadge from '../components/ClubBadge.jsx'
import { SEASONS, resolveSeason, seasonMatchesQuery } from '../data/openFootball.js'
import { officialStandings } from '../data/officialStandings.js'
import { getFinalStandings } from '../domain/standings.js'
import styles from './StandingsPage.module.css'

const columns = [
  ['played', 'J', 'Jogos disputados'],
  ['goalDifference', 'DG', 'Diferença de golos'],
  ['points', 'Pts', 'Pontos'],
  ['wins', 'V', 'Vitórias'],
  ['draws', 'E', 'Empates'],
  ['losses', 'D', 'Derrotas'],
  ['goalsFor', 'GM', 'Golos marcados'],
  ['goalsAgainst', 'GS', 'Golos sofridos'],
]

function StandingsTable({ rows, season }) {
  return (
    <>
      <p className={styles.scrollHint}>Desliza a tabela para ver mais estatísticas.</p>
      <div className={styles.scroller} role="region" aria-labelledby="standings-title" tabIndex={0}>
        <table className={styles.table} aria-labelledby="standings-title">
          <thead>
            <tr>
              <th className={styles.position} scope="col" aria-label="Posição">#</th>
              <th className={styles.club} scope="col">Clube</th>
              {columns.map(([key, short, label]) => (
                <th key={key} scope="col" aria-label={label} title={label}>{short}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.club.id}>
                <td className={styles.position}>{row.position}</td>
                <th className={styles.club} scope="row">
                  <Link to={`/clubes/${row.club.id}?epoca=${season}`}>
                    <ClubBadge clubId={row.club.id} />
                    <span>{row.club.name}</span>
                  </Link>
                </th>
                {columns.map(([key]) => (
                  <td className={key === 'points' ? styles.points : undefined} key={key}>
                    {key === 'goalDifference' && row[key] > 0 ? `+${row[key]}` : row[key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default function StandingsPage() {
  const [params, setParams] = useSearchParams()
  const season = resolveSeason(params.get('epoca'))
  const { teams, source } = officialStandings[season]
  const { data: matches, isPending, isError, refetch } = useQuery(seasonMatchesQuery(season))
  const rows = matches && getFinalStandings(matches, teams)

  return (
    <>
      <h1>Classificação</h1>
      <p>Tabela final da Primeira Liga portuguesa.</p>
      <label className={styles.season}>
        Época
        <select value={season} onChange={event => setParams({ epoca: event.target.value })}>
          {SEASONS.map(value => <option key={value} value={value}>{value.replace('-', '/')}</option>)}
        </select>
      </label>
      <section aria-labelledby="standings-title">
        <h2 id="standings-title">Época {season.replace('-', '/')}</h2>
        {isPending && <p role="status">A carregar a classificação…</p>}
        {(isError || rows === null) && (
          <div className="query-error">
            <p role="alert">Não foi possível carregar todos os resultados desta época.</p>
            <button type="button" onClick={() => refetch()}>Tentar novamente</button>
          </div>
        )}
        {rows && <StandingsTable key={season} rows={rows} season={season} />}
        <p className={styles.source}>Posições e pontos oficiais na <a href={source}>Liga Portugal</a>. Estatísticas calculadas a partir dos resultados da época.</p>
      </section>
    </>
  )
}
