import { Link } from 'react-router-dom'
import SpotCounter from './SpotCounter'
import SportTag from './SportTag'
import SkillBars from './SkillBars'
import StatusBadge from './StatusBadge'
import { formatCost, formatGameDate, formatTime } from '../../utils/formatters'
import { gameImage } from '../../constants/images'

function GameCard({ game }) {
  const isInactive = game.status === 'cancelled' || game.status === 'finished'

  return (
    <Link
      to={`/games/${game.id}`}
      className={
        isInactive
          ? 'group card-lift zoom-frame flex flex-col border-2 border-outline-variant rounded-lg bg-surface-container-lowest overflow-hidden opacity-60'
          : 'group card-lift zoom-frame flex flex-col border-2 border-outline-variant rounded-lg bg-surface-container-lowest overflow-hidden'
      }
    >
      <div className="relative h-44 w-full overflow-hidden bg-primary">
        {gameImage(game) ? (
          <img src={gameImage(game)} alt="" loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-[48px] text-on-primary/25">
              {game.sport?.icon || 'sports'}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/10 to-transparent" />

        <SportTag sport={game.sport} className="absolute top-3 left-3" />
        <StatusBadge status={game.status} spotsLeft={game.spotsLeft} />

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <h3 className="font-headline-sm text-headline-sm text-on-primary uppercase drop-shadow-sm">
            {game.title}
          </h3>
          <span className="shrink-0 px-2 py-1 rounded-sm bg-surface-container-lowest/95 font-data-sm text-data-sm text-primary">
            {formatCost(game.costPerPlayer)}
          </span>
        </div>
      </div>

      <div className="flex-1 p-stack-md flex flex-col gap-stack-md">
        <div className="flex flex-col gap-stack-sm">
          <p className="flex items-center gap-1.5 font-data-sm text-data-sm text-on-surface">
            <span className="material-symbols-outlined text-[15px] text-primary">schedule</span>
            {formatGameDate(game.date)}, {formatTime(game.startTime)}
          </p>
          <p className="flex items-center gap-1.5 font-data-sm text-data-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[15px] text-primary">location_on</span>
            <span className="truncate">{game.venue}</span>
          </p>
          <p className="flex items-center gap-1.5 font-data-sm text-data-sm text-on-surface-variant uppercase">
            <SkillBars level={game.skillLevel} />
            {game.skillLevel}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-outline-variant pt-stack-md">
          <div className="flex items-center gap-2">
            <SpotCounter filled={game.spotsFilled} total={game.totalSpots} />
            <span className="font-data-sm text-data-sm text-on-surface-variant">
              {game.spotsFilled}/{game.totalSpots}
            </span>
          </div>
          <span className="flex items-center gap-1 text-label-sm font-label-sm text-primary uppercase">
            View
            <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
              arrow_forward
            </span>
          </span>
        </div>
      </div>
    </Link>
  )
}

export default GameCard
