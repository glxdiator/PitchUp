export const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced']

export const GAME_SKILL_LEVELS = [...SKILL_LEVELS, 'any']

export const FILTER_SKILL_LEVELS = ['Any skill', ...SKILL_LEVELS]

export const DURATIONS = [30, 45, 60, 90, 120, 180, 240]

export const MIN_DURATION_MINUTES = 5

export const MAX_DURATION_MINUTES = 24 * 60

export const SPORT_ICONS = {
  Football: 'sports_soccer',
  Basketball: 'sports_basketball',
  Tennis: 'sports_tennis',
  Volleyball: 'sports_volleyball',
  Padel: 'sports_tennis',
  Athletics: 'directions_run',
}

export const GAME_STATUS_LABELS = {
  open: 'Open',
  full: 'Full',
  cancelled: 'Cancelled',
  finished: 'Finished',
}
