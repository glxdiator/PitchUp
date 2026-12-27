/**
 * The single gateway between the React app and the PitchUp API.
 *
 * Every network call in the application goes through this module — no component calls
 * fetch() directly. That keeps the base URL, the auth scheme, error normalisation and
 * session-expiry handling in one place instead of spread across the UI.
 *
 * Auth: the JWT returned at login is kept in localStorage and attached to every
 * protected request as `Authorization: Bearer <token>`.
 */

import { resolveImageUrl } from '../utils/imageUrl'

// Always relative. In production the API and the React app are served from the same
// origin, so '/api' is simply correct. In development the Vite dev server proxies /api
// through to the Express server on :3000 (see vite.config.mjs), so the same path works
// there too — which means no build-time URL is ever baked into the bundle.
const API_URL = '/api'

const TOKEN_KEY = 'token'

// --------------------------------------------------------------------------
// Session helpers
// --------------------------------------------------------------------------

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function isAuthenticated() {
  return Boolean(getAuthToken())
}

// Re-exported so callers already importing the API layer can resolve an image URL
// without reaching for a second module. The implementation lives in utils/imageUrl.
export { resolveImageUrl }

/**
 * The token expired or was rejected. Drop the local copy and bounce to the login screen
 * so the user gets a clear prompt instead of a page full of failed requests.
 */
function handleExpiredSession() {
  clearAuthToken()
  if (window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
}

// --------------------------------------------------------------------------
// Request plumbing
// --------------------------------------------------------------------------

function buildHeaders(withAuth, isJson = true) {
  const headers = {}
  if (isJson) headers['Content-Type'] = 'application/json'
  if (withAuth) {
    const token = getAuthToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

/**
 * Normalise every response into either parsed data or a thrown Error carrying a
 * human-readable `message` and the HTTP `status`, so callers only ever handle one shape.
 */
async function handleResponse(response) {
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const errorData = await response.json()
      message = errorData.message || errorData.error?.message || message
    } catch {
      // A non-JSON error body (a proxy error page, an empty 502) keeps the default text.
    }

    // Only an auth failure that actually mentions the token means "your session ended".
    // A plain 403 from a permission rule must not log the user out.
    const isExpiredSession =
      (response.status === 401 || response.status === 403) &&
      /token/i.test(message) &&
      Boolean(getAuthToken())
    if (isExpiredSession) handleExpiredSession()

    const error = new Error(message)
    error.status = response.status
    throw error
  }

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    const text = await response.text()
    // An HTML body here almost always means the request hit a dev server or a proxy
    // rather than the API, which is worth saying plainly.
    if (text.trimStart().startsWith('<!')) {
      const error = new Error('Could not reach the API. Make sure the backend is running.')
      error.status = response.status
      throw error
    }
    const error = new Error(`Unexpected response from server (${response.status})`)
    error.status = response.status
    throw error
  }

  return response.json()
}

/** One place where fetch is actually called. */
async function request(path, { method = 'GET', body, auth = true, isForm = false } = {}) {
  const options = {
    method,
    headers: buildHeaders(auth, !isForm),
  }

  if (body !== undefined) {
    // FormData sets its own multipart Content-Type with the boundary; overriding it breaks the upload.
    options.body = isForm ? body : JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, options)
  } catch {
    // fetch only rejects on a genuine network failure, so this is the offline / API-down case.
    const error = new Error('Could not reach the server. Check your connection and try again.')
    error.status = 0
    throw error
  }

  return handleResponse(response)
}

/** Serialise a filter object into a query string, dropping empty values. */
function toQuery(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) params.append(key, value)
  })
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

// --------------------------------------------------------------------------
// Auth
// --------------------------------------------------------------------------

/** Sign in and store the JWT locally for the Authorization header. */
export async function login(email, password) {
  const data = await request('/auth/login', { method: 'POST', body: { email, password }, auth: false })
  setAuthToken(data.token)
  return data
}

/** Create an account and sign straight in. */
export async function register(details) {
  const data = await request('/auth/register', { method: 'POST', body: details, auth: false })
  setAuthToken(data.token)
  return data
}

/** Sign out: tell the API, then drop the locally stored token. */
export async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' })
  } finally {
    // The local session is dropped even if the network call fails.
    clearAuthToken()
  }
}

export function getCurrentUser() {
  return request('/auth/me')
}

/** Soft-delete the signed-in user's own account. */
export function deleteMyAccount() {
  return request('/auth/me', { method: 'DELETE' })
}

// --------------------------------------------------------------------------
// Users
// --------------------------------------------------------------------------

export function getAllUsers() {
  return request('/users')
}

export function getUserById(id) {
  return request(`/users/${id}`)
}

export function createUser(details) {
  return request('/users', { method: 'POST', body: details })
}

export function updateUser(id, details) {
  return request(`/users/${id}`, { method: 'PATCH', body: details })
}

export function deleteUser(id) {
  return request(`/users/${id}`, { method: 'DELETE' })
}

// --------------------------------------------------------------------------
// Sports
// --------------------------------------------------------------------------

export function getSports() {
  return request('/sports', { auth: false })
}

export function getSportById(id) {
  return request(`/sports/${id}`)
}

// --------------------------------------------------------------------------
// Games
// --------------------------------------------------------------------------

export function getFeaturedGames(limit = 4) {
  return request(`/featured-games${toQuery({ limit })}`, { auth: false })
}

export function getAllGames(filters = {}) {
  return request(`/games${toQuery(filters)}`)
}

export function getMyGames() {
  return request('/games/mine')
}

export function getGamesByHost(hostId) {
  return request(`/games${toQuery({ hostId })}`)
}

export function getGameById(id) {
  return request(`/games/${id}`)
}

export function createGame(game) {
  return request('/games', { method: 'POST', body: game })
}

export function updateGame(id, game) {
  return request(`/games/${id}`, { method: 'PATCH', body: game })
}

export function deleteGame(id) {
  return request(`/games/${id}`, { method: 'DELETE' })
}

/** Upload a cover image for a game; stored under a UUID name, old file removed. */
export function uploadGameCover(gameId, file) {
  const form = new FormData()
  form.append('image', file)
  return request(`/games/${gameId}/cover`, { method: 'POST', body: form, isForm: true })
}

// --------------------------------------------------------------------------
// Participants
// --------------------------------------------------------------------------

export function getParticipants(gameId) {
  return request(`/games/${gameId}/participants`)
}

export function getMyParticipations() {
  return request('/participants')
}

export function leaveGame(gameId, participantId) {
  return request(`/games/${gameId}/participants/${participantId}`, { method: 'DELETE' })
}

// --------------------------------------------------------------------------
// Join requests
// --------------------------------------------------------------------------

export function requestSpot(gameId, details) {
  return request(`/games/${gameId}/requests`, { method: 'POST', body: details })
}

export function getRequests() {
  return request('/requests')
}

export function getRequestById(id) {
  return request(`/requests/${id}`)
}

/** Generic update — the host may set `status`, the sender may reword `message`. */
export function updateRequest(id, changes) {
  return request(`/requests/${id}`, { method: 'PATCH', body: changes })
}

export function acceptRequest(requestId) {
  return request(`/requests/${requestId}/accept`, { method: 'POST' })
}

export function declineRequest(requestId) {
  return request(`/requests/${requestId}/decline`, { method: 'POST' })
}

export function cancelRequest(requestId) {
  return request(`/requests/${requestId}`, { method: 'DELETE' })
}

// --------------------------------------------------------------------------
// Chat
// --------------------------------------------------------------------------

export function getConversations() {
  return request('/conversations')
}

export function getRoom(roomId) {
  return request(`/conversations/${roomId}`)
}

export function getRoomMessages(roomId) {
  return request(`/conversations/${roomId}/messages`)
}

export function getGameMessages(gameId) {
  return request(`/games/${gameId}/messages`)
}

export function sendMessage(gameId, body) {
  return request(`/games/${gameId}/messages`, { method: 'POST', body: { body } })
}
