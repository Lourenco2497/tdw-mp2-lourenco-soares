import { Link } from 'react-router'

export default function GamesPage() {
  return (
    <>
      <h1>Jogos</h1>
      <p>Arquivo de resultados da Primeira Liga portuguesa.</p>
      <section>
        <h2>Resultados por época</h2>
        <p>Os resultados ainda não estão disponíveis. Já podes abrir uma ficha de exemplo.</p>
        <Link to="/clubes/sporting?epoca=2025-26">Ficha do Sporting CP</Link>
      </section>
    </>
  )
}
