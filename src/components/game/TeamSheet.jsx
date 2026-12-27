import { Link } from 'react-router-dom'
import ChatAvatar from '../ui/ChatAvatar'

/** Avatars of confirmed players, followed by a dashed placeholder per remaining spot. */
function TeamSheet({ participants, spotsLeft }) {
  return (
    <div className="border-t-2 border-outline-variant pt-stack-md">
      <p className="text-label-sm font-label-sm text-on-surface-variant uppercase mb-stack-md">On the team sheet</p>
      <div className="flex flex-wrap gap-2">
        {participants.map((participant) => (
          <Link
            key={participant.id}
            to={`/users/${participant.player.id}`}
            title={participant.player.name}
            className="hover:-translate-y-0.5 transition-transform"
          >
            <ChatAvatar src={participant.player.avatarUrl} name={participant.player.name} />
          </Link>
        ))}
        {Array.from({ length: spotsLeft }, (unused, index) => (
          <span
            key={`open-${index}`}
            title="Open spot"
            className="w-8 h-8 rounded-full border-2 border-dashed border-outline flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined text-[14px] text-outline">add</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default TeamSheet
