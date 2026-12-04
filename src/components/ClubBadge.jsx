const badges = import.meta.glob('../assets/club-badges/*.png', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

export default function ClubBadge({ clubId, size = 24, loading = 'lazy' }) {
  const src = badges[`../assets/club-badges/${clubId}.png`]
  if (!src) return null

  return <img className="club-badge" src={src} alt="" width={size} height={size} loading={loading} />
}
