import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import HomePage from './components/pages/HomePage'
import LoginPage from './components/pages/LoginPage'
import GamesPage from './components/pages/GamesPage'
import GameDetailPage from './components/pages/GameDetailPage'
import GameFormPage from './components/pages/GameFormPage'
import RequestsPage from './components/pages/RequestsPage'
import ChatsPage from './components/pages/ChatsPage'
import ChatPage from './components/pages/ChatPage'
import ProfilePage from './components/pages/ProfilePage'
import UserProfilePage from './components/pages/UserProfilePage'
import AdminUsersPage from './components/pages/AdminUsersPage'
import NotFoundPage from './components/pages/NotFoundPage'
import ProtectedRoute from './components/layout/ProtectedRoute'
import ErrorBoundary from './components/layout/ErrorBoundary'

/**
 * Route table for the whole app.
 *
 * Everything past the two public routes sits behind ProtectedRoute, which bounces a
 * visitor without a token to the login screen. The ErrorBoundary wraps the router so a
 * render-time crash on any page shows a recovery screen instead of a blank white page.
 */
function App() {
  return (
    <ErrorBoundary>
      <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/games"
          element={
            <ProtectedRoute>
              <GamesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/games/new"
          element={
            <ProtectedRoute>
              <GameFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/games/:id"
          element={
            <ProtectedRoute>
              <GameDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/games/:id/edit"
          element={
            <ProtectedRoute>
              <GameFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inbox"
          element={
            <ProtectedRoute>
              <RequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chats"
          element={
            <ProtectedRoute>
              <ChatsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:gameId"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/:id"
          element={
            <ProtectedRoute>
              <UserProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />

        {/* Anything unmatched renders the custom 404 rather than a blank screen. */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Router>
    </ErrorBoundary>
  )
}

export default App
