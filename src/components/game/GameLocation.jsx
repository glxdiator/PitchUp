import { mapLinkLabel, mapLinkUrl } from '../../utils/formatters'

/** Venue text plus, when the host supplied one, a link straight to the exact spot. */
function GameLocation({ game }) {
  const url = mapLinkUrl(game.mapLink)

  return (
    <>
      <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase">Location</h2>
      <p className="mt-stack-md font-body-md text-body-md text-on-surface-variant">
        {game.venue}
        {game.addressDetails ? `, ${game.addressDetails}` : ''}
      </p>
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="press mt-stack-md inline-flex items-center gap-2 border-2 border-primary text-primary px-4 py-2.5 text-label-md font-label-md font-bold uppercase hover:bg-primary hover:text-on-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">pin_drop</span>
          {mapLinkLabel(game.mapLink)}
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
        </a>
      )}
    </>
  )
}

export default GameLocation
