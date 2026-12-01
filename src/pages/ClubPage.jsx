import { Link } from 'react-router'

export default function ClubPage() {
  return (
    <>
      <h1>Ficha de clube</h1>
      <p>Os resultados do clube e a evolução dos pontos por jornada serão apresentados aqui.</p>
      <Link to="/jogos">Voltar aos jogos</Link>
    </>
  )
}
