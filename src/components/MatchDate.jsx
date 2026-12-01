const formatter = new Intl.DateTimeFormat('pt-PT', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export default function MatchDate({ date }) {
  return <time dateTime={date}>{formatter.format(new Date(date))}</time>
}
