function SportTag({ sport, className = '' }) {
  if (!sport) return null

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-tertiary text-on-tertiary font-label-sm text-label-sm uppercase ${className}`}
    >
      <span className="material-symbols-outlined text-[15px]">{sport.icon || 'sports'}</span>
      {sport.name}
    </span>
  )
}

export default SportTag
