import ChatAvatar from '../ui/ChatAvatar'

/** Identity card at the top of the profile: picture, name, role and the two stat tiles. */
function ProfileHeader({ user, hostedCount }) {
  return (
    <div className="animate-fade-up flex flex-wrap items-center gap-stack-lg border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg">
      <ChatAvatar src={user.avatarUrl} name={user.name} size="xl" />

      <div className="flex flex-col gap-1">
        <span className="font-headline-md text-headline-md text-on-surface uppercase">{user.name}</span>
        <span className="font-data-sm text-data-sm text-on-surface-variant uppercase">
          {user.role} · joined {user.joined || 'recently'}
        </span>
        <span className="font-body-sm text-body-sm text-on-surface-variant">{user.email}</span>
      </div>

      <div className="sm:ml-auto flex items-center gap-stack-lg">
        <ProfileStat value={hostedCount} label="Hosted" />
        <ProfileStat value={user.gamesPlayed} label="Played" />
      </div>
    </div>
  )
}

function ProfileStat({ value, label }) {
  return (
    <div className="text-center">
      <span className="block font-data-md text-data-lg text-primary">{value}</span>
      <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">{label}</span>
    </div>
  )
}

export default ProfileHeader
