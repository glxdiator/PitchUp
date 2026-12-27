import { resolveImageUrl } from '../utils/imageUrl'

const UNSPLASH = 'https://images.unsplash.com'

function photo(id, width = 1200, quality = 80) {
  return `${UNSPLASH}/${id}?auto=format&fit=crop&w=${width}&q=${quality}`
}

export const HERO_IMAGE = photo('photo-1459865264687-595d652de67e', 1900)
export const AUTH_IMAGE = photo('photo-1562774053-701939374585', 1400)
export const JOIN_IMAGE = photo('photo-1519861531473-9200262188bf', 1400)

// A game's own cover if it has one, otherwise the stock image for its sport.
export function gameImage(game) {
  return resolveImageUrl(game?.coverImage || game?.sport?.imageUrl || '')
}

export function sportImage(sport) {
  return resolveImageUrl(sport?.imageUrl || '')
}
