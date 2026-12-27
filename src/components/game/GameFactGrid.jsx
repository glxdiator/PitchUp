import SkillBars from '../ui/SkillBars'
import { addMinutesToTime, formatDuration, formatGameDate, formatTime } from '../../utils/formatters'

/** The four at-a-glance facts under the hero: when, where, level and duration. */
function GameFactGrid({ game }) {
  const facts = [
    {
      icon: 'event',
      label: 'When',
      value: `${formatGameDate(game.date)} ${formatTime(game.startTime)}–${addMinutesToTime(game.startTime, game.durationMinutes)}`,
    },
    { icon: 'location_on', label: 'Where', value: game.venue },
    { skillLevel: game.skillLevel, label: 'Level', value: game.skillLevel, capitalize: true },
    { icon: 'timer', label: 'Duration', value: formatDuration(game.durationMinutes) },
  ]

  return (
    <dl className="stagger mt-stack-lg grid grid-cols-2 sm:grid-cols-4 gap-gutter">
      {facts.map((fact) => (
        <div key={fact.label} className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-md">
          <dt className="flex items-center gap-1.5 text-label-sm font-label-sm text-on-surface-variant uppercase">
            {fact.icon ? (
              <span className="material-symbols-outlined text-[15px] text-primary">{fact.icon}</span>
            ) : (
              <SkillBars level={fact.skillLevel} />
            )}
            {fact.label}
          </dt>
          <dd
            className={
              fact.capitalize
                ? 'mt-1.5 font-data-md text-data-md text-on-surface capitalize'
                : 'mt-1.5 font-data-md text-data-md text-on-surface'
            }
          >
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default GameFactGrid
