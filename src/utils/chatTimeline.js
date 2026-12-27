import { formatDateDivider } from './formatters'

// Messages from the same person land in one visual block until this much quiet time
// passes, after which the next one starts a fresh block with its own header and gap.
export const GROUP_GAP_MS = 5 * 60 * 1000

/**
 * Walk the flat message list once and turn it into rows to render: date dividers where
 * the day changes, centred service notices, and chat bubbles carrying the grouping flags
 * that drive their spacing and corner rounding.
 */
export function buildTimeline(messages) {
  const rows = []
  let lastDateKey = null
  let previousBubble = null

  messages.forEach((message, messageIndex) => {
    const time = new Date(message.createdAt).getTime()
    const dateKey = Number.isNaN(time) ? '' : new Date(time).toDateString()

    if (dateKey && dateKey !== lastDateKey) {
      rows.push({ kind: 'divider', key: `divider-${dateKey}`, label: formatDateDivider(message.createdAt) })
      lastDateKey = dateKey
      previousBubble = null
    }

    if (message.type === 'system') {
      rows.push({ kind: 'system', key: `system-${message.id}`, message })
      previousBubble = null
      return
    }

    const continuesGroup =
      previousBubble !== null &&
      Number(previousBubble.message.senderId) === Number(message.senderId) &&
      Number.isFinite(time) &&
      time - previousBubble.time <= GROUP_GAP_MS

    const row = {
      kind: 'bubble',
      key: `message-${message.id}`,
      message,
      messageIndex,
      time,
      startsGroup: !continuesGroup,
      endsGroup: true,
    }

    if (continuesGroup) previousBubble.endsGroup = false

    rows.push(row)
    previousBubble = row
  })

  return rows
}

/**
 * Large radius everywhere except the corner facing the sender's own side, which stays
 * sharp on the last bubble of a block (the "tail") and only lightly rounded on the ones
 * above it, so a run of messages reads as a single stack.
 */
export function bubbleShape(isOwn, startsGroup, endsGroup) {
  const corners = isOwn
    ? [startsGroup ? '' : 'rounded-tr-md', endsGroup ? 'rounded-br-none' : 'rounded-br-md']
    : [startsGroup ? '' : 'rounded-tl-md', endsGroup ? 'rounded-bl-none' : 'rounded-bl-md']

  return ['rounded-2xl', ...corners].filter(Boolean).join(' ')
}

/**
 * There is no read state in the schema, so a double tick is inferred: once somebody else
 * has posted, everything you sent before that has demonstrably been seen. Returns the
 * index of the most recent message from anybody other than the viewer.
 */
export function lastReplyIndex(messages, currentUserId) {
  return messages.reduce(
    (latest, message, index) =>
      message.type !== 'system' && Number(message.senderId) !== Number(currentUserId) ? index : latest,
    -1,
  )
}
