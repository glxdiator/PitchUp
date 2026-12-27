const path = require('path')
const fs = require('fs')
const http = require('http')
const dotenv = require('dotenv')
dotenv.config({ path: path.resolve(__dirname, '..', '.env') })
dotenv.config({ path: path.resolve(__dirname, '.env') })

const express = require('express')
const cors = require('cors')

const { logger, requestLogger } = require('./services/logger')
const database = require('./services/database')
const websockets = require('./services/websockets')
const { seedDatabase } = require('./services/seed')
const { UPLOAD_DIR } = require('./services/uploads')
const { sendError } = require('./utils/fail')

const indexRouter = require('./routes/index')
const authRouter = require('./routes/auth')
const usersRouter = require('./routes/users')
const sportsRouter = require('./routes/sports')
const gamesRouter = require('./routes/games')
const requestsRouter = require('./routes/requests')
const participantsRouter = require('./routes/participants')
const conversationsRouter = require('./routes/conversations')

const PORT = parseInt(process.env.PORT, 10) || 3000
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

// Where `npm run build` puts the React app. In production Express serves it, so the
// whole project runs as a single process on a single port.
const DIST_DIR = path.resolve(__dirname, '..', 'dist')

// Secrets have no safe default: falling back to a literal would both defeat the point of
// the .env file and ship a guessable JWT key, so a missing value stops startup instead.
const REQUIRED_ENV = ['JWT_SECRET', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD']
const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key] || !String(process.env[key]).trim())
if (missingEnv.length > 0) {
  console.error(`Missing required environment variable(s): ${missingEnv.join(', ')}`)
  console.error('Copy .env.example to .env and fill in the values.')
  process.exit(1)
}
if (process.env.JWT_SECRET.trim() === 'your-jwt-secret-here') {
  console.error('JWT_SECRET is still the example value. Generate your own, see .env.example.')
  process.exit(1)
}

const app = express()

// Behind the campus-cloud proxy the client IP and protocol arrive in X-Forwarded-*
// headers; trusting them keeps request logs accurate.
app.set('trust proxy', 1)

// Every request and its status code is logged to backend/logs via winston.
app.use(requestLogger)

app.use(express.json({ limit: '25mb' }))
app.use(express.urlencoded({ extended: true, limit: '25mb' }))

// In production the SPA is same-origin, so CORS only really matters for the Vite dev
// server on :5173. The JWT travels in the Authorization header, which must be allowed.
const allowedOrigins = CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? true : allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

// Uploaded images, served read-only from the uploads directory under UUID filenames.
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }))

app.use('/api', indexRouter)
app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/sports', sportsRouter)
app.use('/api/games', gamesRouter)
app.use('/api/requests', requestsRouter)
app.use('/api/participants', participantsRouter)
app.use('/api/conversations', conversationsRouter)

// An unmatched /api path is a 404 in the same JSON shape as every other error, so a
// client never has to deal with Express's default HTML error page.
app.use('/api', (req, res, next) => {
  if (res.headersSent) return next()
  sendError(res, 404, `Not found: ${req.method} ${req.originalUrl}`)
})

// The built React app. Everything that is not /api or /uploads falls through to
// index.html so client-side routes like /games/3 survive a page refresh.
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR))
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
} else {
  // Local development: Vite serves the frontend on :5173 instead.
  app.get('*', (req, res) => {
    sendError(res, 404, `Not found: ${req.method} ${req.originalUrl}`)
  })
}

// Final safety net. Expected failures are answered inside the controllers; whatever
// arrives here is a bug, so it is logged with its stack and reported as a flat 500.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'Invalid JSON body')
  }

  logger.error(`Unhandled error on ${req.method} ${req.originalUrl}: ${err.message}`, {
    stack: err.stack,
  })

  if (res.headersSent) return next(err)
  return sendError(res, 500, 'Internal server error')
})

async function initDatabase() {
  await database.testConnection()
  logger.info(
    `MySQL connected (${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME})`,
  )
  await database.syncDatabase()
  await seedDatabase()
}

initDatabase().catch((error) => {
  // A database that is unreachable at boot should not stop the process: the API still
  // answers, and every request that needs data reports a clean error instead.
  logger.error(`WARNING: database setup failed — ${error.message}`)
  logger.error('Check the credentials in .env and that the DB is reachable.')
})

// One HTTP server for everything. Socket.IO is attached to it rather than opening a port
// of its own, because the campus cloud exposes a single port per node — so the API, the
// React app and the chat all share one origin.
const server = http.createServer(app)

websockets.start(server, CORS_ORIGIN)

server.listen(PORT, () => {
  logger.info(`PitchUp listening on http://localhost:${PORT}`)
  if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    logger.info('Serving the built React app from dist/')
  } else {
    logger.info('No dist/ build found — run `npm run build`, or use `npm run dev` for the Vite dev server')
  }
})

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    logger.error(`Port ${PORT} is already in use. Stop the other process or set PORT in .env.`)
    process.exit(1)
  }
  logger.error(`HTTP server error: ${error.message}`)
})

// A rejected promise or a throw outside the request cycle would otherwise terminate the
// process on modern Node. Both are logged; the server keeps serving.
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled promise rejection: ${reason instanceof Error ? reason.stack : reason}`)
})

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught exception: ${error.stack || error.message}`)
})

module.exports = app
