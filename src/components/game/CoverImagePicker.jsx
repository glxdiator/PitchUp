import { useEffect, useRef, useState } from 'react'
import * as apiService from '../../services/apiService'
import { resolveImageUrl } from '../../utils/imageUrl'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

/**
 * Cover image chooser with live preview.
 *
 * The file is previewed locally straight away but is not uploaded here: a new game has no
 * id yet, so the page saves the game first and then posts the file to
 * /api/games/:id/cover, which stores it under a UUID name and deletes the old one.
 */
function CoverImagePicker({ existingUrl, file, onFileChange, onClear }) {
  const previewUrlRef = useRef(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  // Rebuild the local preview whenever the chosen file changes.
  useEffect(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    if (file) {
      const objectUrl = URL.createObjectURL(file)
      previewUrlRef.current = objectUrl
      setPreview(objectUrl)
    } else {
      setPreview('')
    }
  }, [file])

  function handleChange(event) {
    const chosen = event.target.files?.[0]
    if (!chosen) return
    setError('')

    if (!ACCEPTED.includes(chosen.type)) {
      setError('Choose a JPEG, PNG, WebP, GIF or AVIF image.')
      return
    }
    if (chosen.size > MAX_IMAGE_BYTES) {
      setError('Image must be smaller than 5MB.')
      return
    }

    onFileChange(chosen)
  }

  const shown = preview || resolveImageUrl(existingUrl)

  return (
    <section className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg flex flex-col gap-stack-md">
      <h2 className="text-label-md font-label-md text-on-surface-variant uppercase">Cover image (optional)</h2>

      {shown ? (
        <div className="relative">
          <img src={shown} alt="Cover preview" className="w-full h-48 object-cover rounded-lg" />
          <button
            type="button"
            onClick={() => {
              setError('')
              onClear()
            }}
            className="absolute top-2 right-2 px-3 py-1 bg-surface-container-lowest text-tertiary text-label-sm font-label-sm font-bold"
          >
            Remove
          </button>
          {file && (
            <span className="absolute bottom-2 left-2 px-2 py-1 bg-surface-container-lowest/90 text-primary text-label-sm font-label-sm">
              New image — saved when you publish
            </span>
          )}
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center gap-1 py-stack-xl border-2 border-dashed border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container transition-colors">
          <span className="material-symbols-outlined text-[32px] text-outline">add_photo_alternate</span>
          <span className="text-label-md font-label-md text-on-surface">Upload cover image</span>
          <span className="text-label-sm font-label-sm text-on-surface-variant">
            PNG, JPG or WebP up to 5MB. Make it stand out!
          </span>
          <input type="file" accept="image/*" className="hidden" onChange={handleChange} />
        </label>
      )}

      {error && (
        <p role="alert" className="text-error font-label-md text-label-md">
          {error}
        </p>
      )}
    </section>
  )
}

export default CoverImagePicker
