import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import { useForm } from '../../hooks/useForm'
import {
  required,
  maxLength,
  minLength,
  notInPast,
  time,
  mapLink as mapLinkRule,
  integer,
  min,
  max,
} from '../../utils/validators'
import PageShell from '../layout/PageShell'
import PageSkeleton from '../ui/PageSkeleton'
import BackButton from '../ui/BackButton'
import ConfirmModal from '../modals/ConfirmModal'
import TextField from '../form/TextField'
import TextAreaField from '../form/TextAreaField'
import SelectField from '../form/SelectField'
import FormError from '../form/FormError'
import SubmitButton from '../form/SubmitButton'
import SportPicker from '../game/SportPicker'
import DurationPicker, { clampDuration } from '../game/DurationPicker'
import SpotStepper from '../game/SpotStepper'
import CoverImagePicker from '../game/CoverImagePicker'
import { GAME_SKILL_LEVELS, DURATIONS } from '../../constants/sports'
import { addMinutesToTime, minutesBetweenTimes } from '../../utils/formatters'

const EMPTY_FORM = {
  sportId: '',
  title: '',
  description: '',
  date: '',
  startTime: '',
  venue: '',
  addressDetails: '',
  mapLink: '',
  totalSpots: 10,
  skillLevel: 'intermediate',
  costPerPlayer: '0',
  isFree: true,
}

// Mirrors the API's rules so a mistake is caught before the request is made.
const SCHEMA = {
  sportId: [required('Sport')],
  title: [required('Game title'), minLength(3, 'Game title'), maxLength(255, 'Game title')],
  description: [maxLength(500, 'Description')],
  date: [required('Date'), notInPast('Date')],
  startTime: [required('Start time'), time('Start time')],
  venue: [required('Venue'), maxLength(255, 'Venue')],
  addressDetails: [maxLength(255, 'Address details')],
  mapLink: [mapLinkRule()],
  totalSpots: [required('Total spots'), integer('Total spots'), min(2, 'Total spots'), max(100, 'Total spots')],
  costPerPlayer: [min(0, 'Cost per player')],
}

/**
 * Create and edit form for a game, used by both /games/new and /games/:id/edit.
 *
 * The cover image is handled in two steps: the game itself is saved first, then the file
 * is posted to the cover endpoint, because a new game has no id to attach a file to until
 * it exists.
 */
function GameFormPage() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()

  const form = useForm(EMPTY_FORM, SCHEMA)
  const { setValue, setAllValues } = form

  const [sports, setSports] = useState([])
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Duration lives outside useForm: three different controls write to it.
  const [durationMinutes, setDurationMinutes] = useState(60)
  const [durationMode, setDurationMode] = useState('preset')
  const [endTime, setEndTime] = useState('')

  const [coverFile, setCoverFile] = useState(null)
  const [existingCover, setExistingCover] = useState('')

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadSports() {
      try {
        const data = await apiService.getSports()
        if (!active) return
        setSports(data)
        // Default to the first sport so a new game starts with a valid selection.
        if (!isEditing) setValue('sportId', data[0]?.id || '')
      } catch {
        if (active) setSports([])
      }
    }

    loadSports()
    return () => {
      active = false
    }
  }, [isEditing, setValue])

  useEffect(() => {
    if (!isEditing) return
    let active = true

    async function loadGame() {
      try {
        const [game, user] = await Promise.all([apiService.getGameById(id), apiService.getCurrentUser()])
        if (!active) return

        // Somebody who is neither the host nor an admin cannot edit; send them to the game.
        if (Number(game.hostId) !== Number(user.id) && user.role !== 'admin') {
          navigate(`/games/${id}`, { replace: true })
          return
        }

        setAllValues({
          sportId: game.sportId,
          title: game.title,
          description: game.description || '',
          date: game.date,
          startTime: game.startTime,
          venue: game.venue,
          addressDetails: game.addressDetails || '',
          mapLink: game.mapLink || '',
          totalSpots: game.totalSpots,
          skillLevel: game.skillLevel,
          costPerPlayer: String(game.costPerPlayer),
          isFree: game.isFree,
        })
        setDurationMinutes(game.durationMinutes)
        setDurationMode(DURATIONS.includes(game.durationMinutes) ? 'preset' : 'custom')
        setEndTime(addMinutesToTime(game.startTime, game.durationMinutes))
        setExistingCover(game.coverImage || '')
      } catch (error) {
        if (active) setFormError(error.message || 'Could not load this game.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadGame()
    return () => {
      active = false
    }
  }, [id, isEditing, navigate, setAllValues])

  function handleModeChange(mode) {
    setDurationMode(mode)
    // Seed the end time from the length already chosen so switching modes never blanks
    // the field the host is about to edit.
    if (mode === 'range' && !endTime) {
      setEndTime(addMinutesToTime(form.values.startTime, durationMinutes))
    }
  }

  function handleEndTimeChange(value) {
    setEndTime(value)
    const span = minutesBetweenTimes(form.values.startTime, value)
    if (span !== null) setDurationMinutes(clampDuration(span))
  }

  function handleStartTimeChange(event) {
    form.handleChange(event)
    // In range mode the length is derived, so moving the start keeps the finish fixed.
    if (durationMode === 'range' && endTime) {
      const span = minutesBetweenTimes(event.target.value, endTime)
      if (span !== null) setDurationMinutes(clampDuration(span))
    }
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError('')
    setIsSaving(true)

    const payload = {
      sportId: Number(values.sportId),
      title: values.title.trim(),
      description: values.description.trim(),
      date: values.date,
      startTime: values.startTime,
      durationMinutes: clampDuration(durationMinutes),
      venue: values.venue.trim(),
      addressDetails: values.addressDetails.trim(),
      mapLink: values.mapLink.trim(),
      totalSpots: Number(values.totalSpots),
      skillLevel: values.skillLevel,
      costPerPlayer: values.isFree ? 0 : Number(values.costPerPlayer),
    }

    // Clearing an existing cover is an explicit empty value; a new file is uploaded after.
    if (!coverFile && !existingCover) payload.coverImage = ''

    try {
      const game = isEditing
        ? await apiService.updateGame(id, payload)
        : await apiService.createGame(payload)

      if (coverFile) {
        await apiService.uploadGameCover(game.id, coverFile)
      }

      navigate(`/games/${game.id}`)
    } catch (error) {
      setFormError(error.message || 'Could not save the game.')
      setIsSaving(false)
    }
  })

  async function handleDelete() {
    setDeleteError('')
    setIsDeleting(true)
    try {
      await apiService.deleteGame(id)
      navigate('/games')
    } catch (error) {
      setDeleteError(error.message || 'Could not delete the game.')
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <PageShell width="max-w-3xl">
        <PageSkeleton rows={4} />
      </PageShell>
    )
  }

  return (
    <PageShell width="max-w-3xl">
      <div className="animate-fade-up mb-stack-md">
        <BackButton to={isEditing ? `/games/${id}` : '/games'} />
      </div>

      <div className="animate-fade-up border-b-[3px] border-primary pb-stack-md">
        <p className="text-label-sm font-label-sm text-tertiary uppercase">
          {isEditing ? 'Update the details' : 'Fill your pitch'}
        </p>
        <h1 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">
          {isEditing ? 'Edit game' : 'Host a game'}
        </h1>
      </div>

      <form onSubmit={onSubmit} noValidate className="stagger mt-stack-lg flex flex-col gap-stack-lg">
        <section className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg flex flex-col gap-stack-md">
          <h2 className="text-label-md font-label-md text-on-surface-variant uppercase">1. The game</h2>

          <SportPicker
            sports={sports}
            value={form.values.sportId}
            onChange={(sportId) => setValue('sportId', sportId)}
            error={form.errorFor('sportId')}
          />
          <TextField {...form.fieldProps('title')} label="Game title" placeholder="e.g., Sunday League Casuals" required />
          <TextAreaField
            {...form.fieldProps('description')}
            label="Description"
            rows={4}
            maxLength={500}
            placeholder="Describe the vibe, rules, or anything players should know..."
          />
        </section>

        <section className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg flex flex-col gap-stack-md">
          <h2 className="text-label-md font-label-md text-on-surface-variant uppercase">2. When and where</h2>

          <div className="grid grid-cols-2 gap-stack-md">
            <TextField {...form.fieldProps('date')} label="Date" type="date" required />
            <TextField
              {...form.fieldProps('startTime')}
              onChange={handleStartTimeChange}
              label="Start time"
              type="time"
              required
            />
          </div>

          <DurationPicker
            mode={durationMode}
            minutes={durationMinutes}
            startTime={form.values.startTime}
            endTime={endTime}
            onModeChange={handleModeChange}
            onMinutesChange={setDurationMinutes}
            onEndTimeChange={handleEndTimeChange}
          />

          <TextField {...form.fieldProps('venue')} label="Venue" placeholder="Search venues..." required />
          <TextField
            {...form.fieldProps('addressDetails')}
            label="Address details (optional)"
            placeholder="Pitch number, entrance details..."
          />
          <TextField
            {...form.fieldProps('mapLink')}
            label="Exact location (optional)"
            placeholder="Google Maps link or coordinates, e.g. 48.2082, 16.3738"
            hint="Players get a one-tap link to the exact spot instead of hunting for the venue."
          />
        </section>

        <section className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg flex flex-col gap-stack-md">
          <h2 className="text-label-md font-label-md text-on-surface-variant uppercase">3. Players</h2>

          <SpotStepper
            value={form.values.totalSpots}
            onChange={(next) => setValue('totalSpots', next)}
            error={form.errorFor('totalSpots')}
          />

          <SelectField
            {...form.fieldProps('skillLevel')}
            label="Skill level"
            options={GAME_SKILL_LEVELS.map((level) => ({ value: level, label: level }))}
          />

          <div className="flex flex-wrap items-end gap-stack-lg">
            <TextField
              {...form.fieldProps('costPerPlayer')}
              label="Cost per player (€)"
              type="number"
              min={0}
              step="0.5"
              disabled={form.values.isFree}
              className="max-w-[220px]"
            />
            <label className="flex items-center gap-2 pb-3 text-label-md font-label-md text-on-surface-variant">
              <input
                type="checkbox"
                name="isFree"
                checked={form.values.isFree}
                onChange={form.handleChange}
                className="w-4 h-4 accent-[#123a5e]"
              />
              This game is free
            </label>
          </div>
        </section>

        <CoverImagePicker
          existingUrl={existingCover}
          file={coverFile}
          onFileChange={setCoverFile}
          onClear={() => {
            setCoverFile(null)
            setExistingCover('')
          }}
        />

        <FormError message={formError} />

        <div className="flex flex-wrap items-center justify-between gap-stack-md">
          {isEditing ? (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="bg-surface border-2 border-tertiary text-tertiary px-5 py-3 text-label-md font-label-md font-bold hover:bg-tertiary/10 transition-colors"
            >
              Delete game
            </button>
          ) : (
            <span />
          )}

          <div className="flex gap-stack-md ml-auto">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="bg-surface border-2 border-outline-variant text-on-surface px-5 py-3 text-label-md font-label-md font-bold hover:bg-surface-container transition-colors"
            >
              Cancel
            </button>
            <SubmitButton isLoading={isSaving} loadingLabel="Saving...">
              {isEditing ? 'Save changes' : 'Publish game'}
            </SubmitButton>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={deleteOpen}
        title="Delete this game?"
        message="This permanently removes the game, its requests, participants and chat history."
        error={deleteError}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </PageShell>
  )
}

export default GameFormPage
