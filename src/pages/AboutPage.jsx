export default function AboutPage() {
  return (
    <>
      <h1>Sobre o projeto</h1>
      <p>O Liga em Retrospetiva é um mini-projeto de Tecnologias de Desenvolvimento Web sobre os resultados da Primeira Liga portuguesa.</p>
      <section>
        <h2>Dados e metodologia</h2>
        <p>A fonte de dados do projeto é o <a href="https://github.com/openfootball/football.json">OpenFootball</a>, que reúne resultados em ficheiros JSON.</p>
        <p>A evolução dos pontos segue a jornada oficial, com três pontos por vitória, um por empate e zero por derrota. O gráfico representa os pontos conquistados em campo a partir dos resultados disponíveis.</p>
      </section>
    </>
  )
}
