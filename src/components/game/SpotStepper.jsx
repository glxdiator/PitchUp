import SpotCounter from '../ui/SpotCounter'

const MIN_SPOTS = 2
const MAX_SPOTS = 100

/** Total-spots stepper with a live capacity preview beside it. */
function SpotStepper({ value, onChange, error }) {
  const numeric = Number(value) || MIN_SPOTS

  return (
    <div className="grid sm:grid-cols-2 gap-stack-md">
      <div className="flex flex-col gap-stack-sm">
        <span className="text-label-sm font-label-sm text-on-surface">Total spots</span>
        <div className="flex items-center gap-stack-md">
          <button
            type="button"
            aria-label="Decrease total spots"
            onClick={() => onChange(Math.max(MIN_SPOTS, numeric - 1))}
            className="w-10 h-10 border-2 border-outline-variant text-on-surface font-bold hover:bg-surface-container transition-colors"
          >
            −
          </button>
          <input
            type="number"
            min={MIN_SPOTS}
            max={MAX_SPOTS}
            aria-label="Total spots"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="w-20 px-2 py-2 text-center border border-outline-variant bg-surface-container-lowest font-data-md text-data-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="button"
            aria-label="Increase total spots"
            onClick={() => onChange(Math.min(MAX_SPOTS, numeric + 1))}
            className="w-10 h-10 border-2 border-outline-variant text-on-surface font-bold hover:bg-surface-container transition-colors"
          >
            +
          </button>
        </div>
        {error && (
          <p role="alert" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
            <span className="material-symbols-outlined text-[14px]">error</span>
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-stack-sm">
        <span className="text-label-sm font-label-sm text-on-surface">Capacity preview</span>
        <div className="py-3">
          <SpotCounter filled={1} total={numeric} size="lg" />
        </div>
      </div>
    </div>
  )
}

export default SpotStepper
