import SportTag from '../ui/SportTag'
import StatusBadge from '../ui/StatusBadge'
import { formatCost } from '../../utils/formatters'
import { gameImage } from '../../constants/images'

/** Cover image banner with the game's title, sport, status and price overlaid. */
function GameHero({ game }) {
  const image = gameImage(game)

  return (
    <div className="relative h-72 sm:h-96 rounded-lg overflow-hidden border-2 border-outline-variant bg-primary">
      {image ? (
        <img src={image} alt="" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <span className="material-symbols-outlined text-[72px] text-on-primary/25">
            {game.sport?.icon || 'sports'}
          </span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/25 to-transparent" />

      <div className="absolute top-4 left-4 flex items-center gap-2">
        <SportTag sport={game.sport} />
        {game.status !== 'open' && <StatusBadge status={game.status} inline />}
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-stack-md">
        <h1 className="font-headline-lg text-headline-lg text-on-primary uppercase">{game.title}</h1>
        <span className="flex items-center gap-2 px-3 py-1.5 rounded-sm bg-accent text-on-accent font-data-md text-data-md">
          <span className="material-symbols-outlined text-[16px]">payments</span>
          {formatCost(game.costPerPlayer)}
        </span>
      </div>
    </div>
  )
}

export default GameHero
