import { Navigate } from 'react-router-dom'
import * as apiService from '../../services/apiService'

/**
 * Route guard for pages that require a signed-in user.
 *
 * This is a UX gate, not a security boundary — it decides what to render, while the API
 * independently rejects any request without a valid token. A visitor without one is sent
 * to the login screen instead of seeing a page that would fail every request it makes.
 */
function ProtectedRoute({ children }) {
  if (!apiService.isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
