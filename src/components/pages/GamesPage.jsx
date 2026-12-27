import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import PageShell from '../layout/PageShell'
import PageHeader from '../layout/PageHeader'
import GameCard from '../ui/GameCard'
import GameCardSkeleton from '../ui/GameCardSkeleton'
import EmptyState from '../ui/EmptyState'
import FormError from '../form/FormError'
import GameFilters from '../game/GameFilters'
import { toDateKey } from '../../utils/formatters'

const PAGE_SIZE = 9

function tomorrowDate() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return toDateKey(date)
}

/** Browse the board, with search and filters that are applied server-side. */
function GamesPage() {
  const [searchParams] = useSearchParams()

  const [games, setGames] = useState([])
  const [sports, setSports] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const [filters, setFilters] = useState({
    search: '',
    sportId: searchParams.get('sportId') || '',
    dateFilter: '',
    skillLevel: '',
    openOnly: false,
  })

  useEffect(() => {
    let active = true

    async function loadSports() {
      try {
        const data = await apiService.getSports()
        if (active) setSports(data)
      } catch {
        if (active) setSports([])
      }
    }

    loadSports()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    setIsLoading(true)

    async function loadGames() {
      const query = {
        search: filters.search,
        sportId: filters.sportId,
        skillLevel: filters.skillLevel,
      }
      if (filters.dateFilter === 'today') query.date = toDateKey()
      if (filters.dateFilter === 'tomorrow') query.date = tomorrowDate()
      if (filters.openOnly) query.openOnly = 'true'

      try {
        const data = await apiService.getAllGames(query)
        if (!active) return
        setGames(data)
        setLoadError('')
      } catch (error) {
        if (!active) return
        setGames([])
        setLoadError(error.message || 'Could not load games.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadGames()
    return () => {
      active = false
    }
  }, [filters])

  // Any filter change resets paging, so "load more" never carries over a stale offset.
  function handleFilterChange(key, value) {
    setFilters((current) => ({ ...current, [key]: value }))
    setVisibleCount(PAGE_SIZE)
  }

  const visibleGames = games.slice(0, visibleCount)

  return (
    <PageShell>
      <PageHeader
        eyebrow="The board"
        title="Games"
        actions={
          <>
            <span className="font-data-md text-data-md text-on-surface-variant">
              {isLoading ? '—' : `${games.length} found`}
            </span>
            <Link
              to="/games/new"
              className="primary-btn press inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold uppercase hover:bg-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Host
            </Link>
          </>
        }
      />

      <GameFilters filters={filters} sports={sports} onChange={handleFilterChange} />

      {loadError && (
        <div className="mt-stack-lg">
          <FormError message={loadError} />
        </div>
      )}

      <div className="stagger mt-stack-lg grid gap-gutter sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && Array.from({ length: 6 }, (unused, index) => <GameCardSkeleton key={index} />)}
        {!isLoading && visibleGames.map((game) => <GameCard key={game.id} game={game} />)}
      </div>

      {!isLoading && games.length === 0 && !loadError && (
        <div className="mt-stack-lg">
          <EmptyState
            title="No games match your filters"
            message="Try widening your search, or be the first to host one."
            action={
              <Link
                to="/games/new"
                className="primary-btn bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold hover:bg-primary-container transition-colors"
              >
                Host a game
              </Link>
            }
          />
        </div>
      )}

      {!isLoading && visibleCount < games.length && (
        <div className="mt-stack-lg flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="press inline-flex items-center gap-2 bg-surface border-2 border-primary text-primary px-6 py-3 text-label-md font-label-md font-bold hover:bg-primary hover:text-on-primary transition-colors uppercase"
          >
            Load more
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </button>
        </div>
      )}
    </PageShell>
  )
}

export default GamesPage
