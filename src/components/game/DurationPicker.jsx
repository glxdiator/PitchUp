import { DURATIONS, MAX_DURATION_MINUTES, MIN_DURATION_MINUTES } from '../../constants/sports'
import { addMinutesToTime, formatDuration, minutesBetweenTimes } from '../../utils/formatters'

/** Keep a length within the range the API accepts. */
export function clampDuration(minutes) {
  const value = Math.round(Number(minutes))
  if (!Number.isFinite(value)) return MIN_DURATION_MINUTES
  return Math.min(MAX_DURATION_MINUTES, Math.max(MIN_DURATION_MINUTES, value))
}

const MODES = [
  { mode: 'preset', label: 'Quick pick' },
  { mode: 'custom', label: 'Custom length' },
  { mode: 'range', label: 'Start to finish' },
]

/**
 * Three ways to express how long a game runs — a common preset, an explicit
 * hours/minutes pair, or a finish time the length is derived from. All three write the
 * same `durationMinutes` value, which is what the API stores.
 */
function DurationPicker({ mode, minutes, startTime, endTime, onModeChange, onMinutesChange, onEndTimeChange }) {
  const chipClass = (active) =>
    active
      ? 'px-4 py-2 border-2 border-primary bg-primary text-on-primary text-label-md font-label-md font-bold transition-colors'
      : 'px-4 py-2 border-2 border-outline-variant bg-surface-container-lowest text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors'

  const numberClass =
    'w-24 px-3 py-3 text-center border border-outline-variant bg-surface-container-lowest font-data-md text-data-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary'

  return (
    <div className="flex flex-col gap-stack-sm">
      <span className="text-label-sm font-label-sm text-on-surface">How long does it run?</span>

      <div className="flex flex-wrap gap-stack-sm" role="group" aria-label="How to set the length">
        {MODES.map((option) => (
          <button
            key={option.mode}
            type="button"
            aria-pressed={mode === option.mode}
            onClick={() => onModeChange(option.mode)}
            className={chipClass(mode === option.mode)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === 'preset' && (
        <div className="flex flex-wrap gap-stack-sm" role="group" aria-label="Duration">
          {DURATIONS.map((preset) => (
            <button
              key={preset}
              type="button"
              aria-pressed={Number(minutes) === preset}
              onClick={() => onMinutesChange(preset)}
              className={
                Number(minutes) === preset
                  ? 'px-4 py-2 border-2 border-primary bg-surface-container-high text-primary font-data-sm text-data-sm font-bold transition-colors'
                  : 'px-4 py-2 border-2 border-outline-variant bg-surface-container-lowest text-on-surface-variant font-data-sm text-data-sm hover:bg-surface-container transition-colors'
              }
            >
              {formatDuration(preset)}
            </button>
          ))}
        </div>
      )}

      {mode === 'custom' && (
        <div className="flex flex-wrap items-end gap-stack-md">
          <div className="flex flex-col gap-stack-sm">
            <label htmlFor="durationHours" className="text-label-sm font-label-sm text-on-surface-variant">
              Hours
            </label>
            <input
              id="durationHours"
              type="number"
              min={0}
              max={24}
              value={Math.floor(Number(minutes) / 60)}
              onChange={(event) => onMinutesChange(clampDuration(Number(event.target.value) * 60 + (Number(minutes) % 60)))}
              className={numberClass}
            />
          </div>
          <div className="flex flex-col gap-stack-sm">
            <label htmlFor="durationMins" className="text-label-sm font-label-sm text-on-surface-variant">
              Minutes
            </label>
            <input
              id="durationMins"
              type="number"
              min={0}
              max={59}
              step={5}
              value={Number(minutes) % 60}
              onChange={(event) =>
                onMinutesChange(clampDuration(Math.floor(Number(minutes) / 60) * 60 + Number(event.target.value)))
              }
              className={numberClass}
            />
          </div>
        </div>
      )}

      {mode === 'range' && (
        <div className="flex flex-col gap-stack-sm max-w-[220px]">
          <label htmlFor="endTime" className="text-label-sm font-label-sm text-on-surface-variant">
            Finish time
          </label>
          <input
            id="endTime"
            type="time"
            value={endTime}
            onChange={(event) => onEndTimeChange(event.target.value)}
            className="block w-full px-3 py-3 border border-outline-variant bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
          />
          {minutesBetweenTimes(startTime, endTime) === null && endTime && (
            <p role="alert" className="text-error font-label-sm text-label-sm">
              Finish time must come after the start time.
            </p>
          )}
        </div>
      )}

      <p className="font-body-sm text-body-sm text-on-surface-variant" aria-live="polite">
        {startTime
          ? `Runs ${formatDuration(minutes)} — ${startTime} to ${addMinutesToTime(startTime, minutes)}.`
          : `Runs ${formatDuration(minutes)}. Set a start time to see when it finishes.`}
      </p>
    </div>
  )
}

export default DurationPicker
