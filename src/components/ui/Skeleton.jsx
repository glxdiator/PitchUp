/**
 * Grey placeholder block used to build skeleton screens. Sizing comes from the caller so
 * a skeleton can be shaped to match whatever it is standing in for.
 */
function Skeleton({ className = '', rounded = 'rounded' }) {
  return <span className={`block animate-pulse bg-surface-container-high ${rounded} ${className}`} aria-hidden="true" />
}

export default Skeleton
