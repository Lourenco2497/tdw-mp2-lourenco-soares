export default function AboutPage() {
  return (
    <>
      <h1>Sobre o projeto</h1>
      <p>O Liga em Retrospetiva é um mini-projeto de Tecnologias de Desenvolvimento Web sobre os resultados da Primeira Liga portuguesa.</p>
      <section>
        <h2>Dados e metodologia</h2>
        <p>O calendário e os resultados são carregados do <a href="https://github.com/openfootball/football.json">OpenFootball</a>. Os marcadores em falta ou divergentes de 2025/26 foram corrigidos com dados do <a href="https://www.football-data.co.uk/portugalm.php">Football-Data.co.uk</a>.</p>
        <p>A evolução dos pontos segue a jornada oficial, com três pontos por vitória, um por empate e zero por derrota. O gráfico representa os pontos conquistados em campo a partir dos resultados disponíveis.</p>
        <p>Os escudos identificam os clubes e pertencem aos respetivos titulares. Os ficheiros foram obtidos no arquivo <a href="https://github.com/leoratzlaff/football-badges/tree/ba8ec269d88498a3842567887677198af43e3dd8">Football Badges</a>.</p>
      </section>
    </>
  )
}
