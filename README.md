# Liga em Retrospetiva

Mini-projeto de Tecnologias de Desenvolvimento Web. A aplicação em React permitirá explorar resultados de épocas da Primeira Liga portuguesa e acompanhar a evolução dos pontos de cada clube ao longo das jornadas.

## Funcionalidades previstas

- Consultar jogos e filtrar por época, jornada ou clube. Os filtros ficam no URL para que a vista possa ser partilhada.
- Abrir a página de um clube para consultar os seus resultados e ver um gráfico de pontos acumulados por jornada.
- Comparar a evolução de dois clubes na mesma época.

## Fonte de dados

A aplicação carrega o calendário e os resultados a partir dos ficheiros JSON públicos do [OpenFootball](https://github.com/openfootball/football.json). Em 2025/26, aplica 21 correções de marcador verificadas no [arquivo português do Football-Data.co.uk](https://www.football-data.co.uk/portugalm.php).

## Desenvolvimento local

Com Node.js 22.12 ou superior, executa o seguinte.

```bash
npm ci
npm run dev
```

Usa `npm run lint` para analisar o código e `npm run build` para gerar a versão de produção em `dist/`.
