/** Sport chooser rendered as a row of toggle chips rather than a dropdown. */
function SportPicker({ sports, value, onChange, error }) {
  return (
    <div className="flex flex-col gap-stack-sm">
      <span className="text-label-sm font-label-sm text-on-surface">
        Sport<span className="text-error ml-0.5" aria-hidden="true">*</span>
      </span>

      <div className="flex flex-wrap gap-stack-md" role="group" aria-label="Sport">
        {sports.map((sport) => {
          const selected = Number(value) === Number(sport.id)
          return (
            <button
              key={sport.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(sport.id)}
              className={
                selected
                  ? 'flex items-center gap-1 px-4 py-2.5 border-2 border-primary bg-primary text-on-primary text-label-md font-label-md font-bold transition-colors'
                  : 'flex items-center gap-1 px-4 py-2.5 border-2 border-outline-variant bg-surface-container-lowest text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors'
              }
            >
              <span className="material-symbols-outlined text-[18px]">{sport.icon}</span>
              {sport.name}
            </button>
          )
        })}
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
          <span className="material-symbols-outlined text-[14px]">error</span>
          {error}
        </p>
      )}
    </div>
  )
}

export default SportPicker
