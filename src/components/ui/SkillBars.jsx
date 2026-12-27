const SKILL_STEPS = {
  any: 0,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
}

// Wide bars with barely any corner radius: at 4px wide with a 4px radius the shortest
// bar rounds into a blob and antialiasing washes the navy out to pale slate, so it no
// longer reads as the same blue as the icons beside it.
const SIZES = {
  md: { width: 'w-1.5', radius: 'rounded-[1px]', heights: ['h-1.5', 'h-2.5', 'h-3.5'] },
  lg: { width: 'w-2', radius: 'rounded-[2px]', heights: ['h-2.5', 'h-4', 'h-5'] },
}

export function skillSteps(level) {
  return SKILL_STEPS[String(level || 'any').toLowerCase()] ?? 0
}

function SkillBars({ level, size = 'md', className = '' }) {
  const filled = skillSteps(level)
  const { width, radius, heights } = SIZES[size] || SIZES.md

  return (
    <span
      className={`inline-flex items-end gap-0.5 shrink-0 ${className}`}
      role="img"
      aria-label={`Skill level ${level || 'any'}, ${filled} of 3`}
    >
      {heights.map((height, index) => (
        <span
          key={height}
          className={
            index < filled
              ? `${width} ${height} ${radius} bg-indicator`
              : `${width} ${height} ${radius} bg-outline-variant`
          }
        />
      ))}
    </span>
  )
}

export default SkillBars
