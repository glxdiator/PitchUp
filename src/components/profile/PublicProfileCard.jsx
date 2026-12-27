import ChatAvatar from '../ui/ChatAvatar'

/**
 * Another player's profile card.
 *
 * `canSeeFullProfile` gates the private block: only an administrator, or the owner of the
 * profile, sees the email address and role. The API applies the same rule, so a regular
 * user is never sent those fields in the first place.
 */
function PublicProfileCard({ profile, canSeeFullProfile }) {
  return (
    <section className="animate-fade-up relative border-2 border-outline-variant rounded-lg bg-surface-container-lowest overflow-hidden">
      <div className="h-24 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 court-lines" />
        <div className="absolute left-1/2 -bottom-16 -translate-x-1/2 w-40 h-40 rounded-full border-2 border-accent/25" />
      </div>

      <div className="p-stack-lg">
        <div className="flex flex-wrap items-end gap-stack-lg -mt-14">
          <span className="relative z-10 rounded-full border-4 border-surface-container-lowest shrink-0">
            <ChatAvatar src={profile.avatarUrl} name={profile.name} size="xl" />
          </span>
          <div className="pb-1">
            <h1 className="font-headline-md text-headline-md text-on-surface uppercase">{profile.name}</h1>
            <p className="font-data-sm text-data-sm text-on-surface-variant uppercase mt-1">
              {profile.gamesPlayed} games played
            </p>
          </div>
          <span className="sm:ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface-container-high text-label-sm font-label-sm text-on-surface-variant uppercase">
            <span className="material-symbols-outlined text-[15px] text-primary">calendar_month</span>
            Joined {profile.joined || 'recently'}
          </span>
        </div>

        {profile.program && (
          <p className="mt-stack-md font-body-md text-body-md text-on-surface-variant">{profile.program}</p>
        )}
        {profile.bio && <p className="mt-stack-sm font-body-md text-body-md text-on-surface">{profile.bio}</p>}

        {canSeeFullProfile && (
          <dl className="mt-stack-md p-stack-md rounded border-2 border-primary bg-surface-container font-body-sm text-body-sm text-on-surface-variant">
            <div className="flex items-center gap-2 text-label-sm font-label-sm text-primary uppercase mb-stack-sm">
              <span className="material-symbols-outlined text-[15px]">shield_person</span>
              Full profile
            </div>
            <div className="flex gap-2">
              <dt>Email:</dt>
              <dd>{profile.email}</dd>
            </div>
            <div className="flex gap-2">
              <dt>Role:</dt>
              <dd className="capitalize">{profile.role}</dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  )
}

export default PublicProfileCard
