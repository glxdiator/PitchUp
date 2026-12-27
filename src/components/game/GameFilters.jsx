import { SKILL_LEVELS } from '../../constants/sports'

/**
 * The filter bar above the games grid. Controlled by the page so the values can drive the
 * API query directly; this component only renders the inputs.
 */
function GameFilters({ filters, sports, onChange }) {
  const selectClass =
    'px-3 py-2.5 border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow'

  return (
    <div className="animate-fade-up mt-stack-lg flex flex-wrap items-center gap-stack-md border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-md">
      <div className="relative flex-1 min-w-[200px]">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="material-symbols-outlined text-outline text-body-lg">search</span>
        </div>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange('search', event.target.value)}
          placeholder="Search location or title"
          aria-label="Search games"
          className="w-full pl-10 pr-3 py-2.5 border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
        />
      </div>

      <select
        value={filters.sportId}
        onChange={(event) => onChange('sportId', event.target.value)}
        aria-label="Filter by sport"
        className={selectClass}
      >
        <option value="">All sports</option>
        {sports.map((sport) => (
          <option key={sport.id} value={sport.id}>
            {sport.name}
          </option>
        ))}
      </select>

      <select
        value={filters.dateFilter}
        onChange={(event) => onChange('dateFilter', event.target.value)}
        aria-label="Filter by date"
        className={selectClass}
      >
        <option value="">Any date</option>
        <option value="today">Today</option>
        <option value="tomorrow">Tomorrow</option>
      </select>

      <select
        value={filters.skillLevel}
        onChange={(event) => onChange('skillLevel', event.target.value)}
        aria-label="Filter by skill level"
        className={`${selectClass} capitalize`}
      >
        <option value="">Any skill</option>
        {SKILL_LEVELS.map((level) => (
          <option key={level} value={level}>
            {level}
          </option>
        ))}
      </select>

      <label className="flex items-center gap-2 text-label-md font-label-md text-on-surface-variant">
        <input
          type="checkbox"
          checked={filters.openOnly}
          onChange={(event) => onChange('openOnly', event.target.checked)}
          className="w-4 h-4 accent-[#123a5e]"
        />
        Only games with open spots
      </label>
    </div>
  )
}

export default GameFilters
