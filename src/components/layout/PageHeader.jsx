/** Eyebrow + title block used at the top of each main page. */
function PageHeader({ eyebrow, title, icon, actions, divider = true }) {
  return (
    <div
      className={`animate-fade-up flex flex-wrap items-end justify-between gap-stack-md ${
        divider ? 'border-b-[3px] border-primary pb-stack-md' : ''
      }`}
    >
      <div>
        {eyebrow && (
          <p className="flex items-center gap-1.5 text-label-sm font-label-sm text-tertiary uppercase">
            {icon && <span className="material-symbols-outlined text-[15px]">{icon}</span>}
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">{title}</h1>
      </div>
      {actions && <div className="flex items-center gap-stack-md">{actions}</div>}
    </div>
  )
}

export default PageHeader
