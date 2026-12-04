# Liga em Retrospetiva

Mini-projeto de Tecnologias de Desenvolvimento Web. A aplicação permite explorar os resultados da Primeira Liga portuguesa nas épocas 2024/25 e 2025/26, consultar a classificação final e acompanhar a evolução dos pontos de cada clube.

[Abrir a aplicação no Cloudflare Pages](https://liga-em-retrospetiva.pages.dev/)

## Funcionalidades

- Consultar jogos e filtrar por época, jornada ou clube. Os filtros ficam no URL para que a vista possa ser partilhada.
- Abrir a ficha de um clube para ver o resumo da época, os resultados e os pontos acumulados por jornada, em gráfico e tabela.
- Comparar a evolução de dois clubes na mesma época e partilhar a comparação através do URL.
- Consultar a classificação final de cada época, com ligação da tabela à ficha de cada clube.

## Dados e metodologia

A aplicação pede os ficheiros JSON públicos do OpenFootball quando o utilizador consulta uma época. Em 2025/26, aplica 21 correções de marcador verificadas no arquivo português do Football-Data.co.uk. [OpenFootball](https://github.com/openfootball/football.json) · [Football-Data.co.uk](https://www.football-data.co.uk/portugalm.php)

O gráfico acumula os pontos em campo pela ordem das jornadas oficiais, com três pontos por vitória, um por empate e zero por derrota. Na classificação final, as posições e os pontos seguem as tabelas da Liga Portugal. As restantes estatísticas são calculadas a partir dos resultados. [Liga Portugal 2024/25](https://www.ligaportugal.pt/competicao/721/liga-portugal-betclic/20242025/classificacao) · [Liga Portugal 2025/26](https://www.ligaportugal.pt/competicao/618/liga-portugal-betclic/20252026/classificacao)

## Implementação

React e Vite suportam a interface, com estilos por página e componente em CSS Modules. O React Router gere as rotas e os parâmetros dos filtros. O TanStack Query partilha os resultados por época entre as páginas e gere os estados de carregamento e erro.

## Desenvolvimento local

Com Node.js 22.12 ou superior, executa o seguinte.

```bash
npm ci
npm run dev
```

Usa `npm test` para correr os testes, `npm run lint` para analisar o código e `npm run build` para gerar a versão de produção em `dist/`. Nos pushes para `main`, o GitHub Actions corre estas verificações e publica o build no Cloudflare Pages. [Workflow de publicação](.github/workflows/deploy.yml)
