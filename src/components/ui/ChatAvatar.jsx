import { useState } from 'react'
import { resolveImageUrl } from '../../utils/imageUrl'

const SIZES = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-12 h-12',
  xl: 'w-24 h-24',
}

const ICON_SIZES = {
  sm: 'text-[16px]',
  md: 'text-[18px]',
  lg: 'text-[24px]',
  xl: 'text-[44px]',
}

/**
 * Circular avatar that falls back to a person icon when there is no picture, or when the
 * one on file fails to load (a since-deleted upload, a dead remote URL).
 */
function ChatAvatar({ src, name, size = 'md' }) {
  const [failed, setFailed] = useState(false)
  const resolved = resolveImageUrl(src)
  const sizeClass = SIZES[size] || SIZES.md
  const iconClass = ICON_SIZES[size] || ICON_SIZES.md

  if (resolved && !failed) {
    return (
      <img
        src={resolved}
        alt={name ? `${name}'s profile` : ''}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-outline-variant shrink-0 bg-surface-container-low`}
      />
    )
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-primary border border-outline-variant flex items-center justify-center text-on-primary shrink-0`}
      aria-hidden="true"
    >
      <span className={`material-symbols-outlined ${iconClass}`}>person</span>
    </div>
  )
}

export default ChatAvatar
