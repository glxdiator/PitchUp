function EmptyState({ icon = 'search_off', title, message, action }) {
  return (
    <div className="animate-fade-up flex flex-col items-center gap-stack-md border-2 border-dashed border-outline-variant rounded-lg bg-surface-container-lowest px-margin-mobile py-stack-xl text-center">
      <span className="flex items-center justify-center w-16 h-16 rounded-full bg-surface-container-high">
        <span className="material-symbols-outlined text-[32px] text-primary">{icon}</span>
      </span>
      <h3 className="font-headline-sm text-headline-sm text-on-surface uppercase">{title}</h3>
      {message && <p className="max-w-sm font-body-md text-body-md text-on-surface-variant">{message}</p>}
      {action}
    </div>
  )
}

export default EmptyState
