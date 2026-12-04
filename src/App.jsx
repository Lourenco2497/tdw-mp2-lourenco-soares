import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router'
import ClubPage from './pages/ClubPage.jsx'
import GamesPage from './pages/GamesPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import StandingsPage from './pages/StandingsPage.jsx'
import { SEASONS } from './data/openFootball.js'

export default function App() {
  const { search } = useLocation()
  const season = new URLSearchParams(search).get('epoca')
  const standingsPath = SEASONS.includes(season) ? `/classificacao?epoca=${season}` : '/classificacao'

  return (
    <>
      <a className="skip-link" href="#conteudo">Saltar para o conteúdo</a>
      <header className="site-header">
        <div className="shell header-inner">
          <Link className="wordmark" to="/jogos">Liga em Retrospetiva</Link>
          <nav aria-label="Navegação principal">
            <NavLink to="/jogos">Jogos</NavLink>
            <NavLink to={standingsPath}>Classificação</NavLink>
            <NavLink to="/sobre">Sobre</NavLink>
          </nav>
        </div>
      </header>
      <main className="shell" id="conteudo" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to={{ pathname: '/jogos', search }} replace />} />
          <Route path="/jogos" element={<GamesPage />} />
          <Route path="/classificacao" element={<StandingsPage />} />
          <Route path="/clubes/:clube" element={<ClubPage />} />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="*" element={
            <>
              <h1>Página não encontrada</h1>
              <Link to="/jogos">Voltar aos jogos</Link>
            </>
          } />
        </Routes>
      </main>
    </>
  )
}
