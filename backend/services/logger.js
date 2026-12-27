const fs = require('fs')
const path = require('path')
const winston = require('winston')
const morgan = require('morgan')

const LOG_DIR = process.env.LOG_DIR || path.resolve(__dirname, '..', 'logs')
const LOG_LEVEL = process.env.LOG_LEVEL || 'info'

// Winston will not create the directory itself, and a missing one makes every write fail
// silently, so it is ensured once at load time.
fs.mkdirSync(LOG_DIR, { recursive: true })

const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
)

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ level, message, timestamp, stack }) =>
    `${timestamp} ${level}: ${stack || message}`),
)

// Three sinks: everything at the configured level goes to combined.log, errors are
// duplicated into error.log so a failure is not buried in request noise, and the console
// stays readable while developing.
const logger = winston.createLogger({
  level: LOG_LEVEL,
  format: fileFormat,
  transports: [
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'combined.log'),
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'error.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
    new winston.transports.Console({ format: consoleFormat }),
  ],
  // A throw inside a logger must not be able to take the process down with it.
  exitOnError: false,
})

// Morgan writes to a stream rather than returning a string, so its line is handed to
// winston instead of stdout and lands in the same files as everything else.
// Logged at 'info', not winston's 'http' level: 'http' ranks *below* 'info' in npm
// levels, so a logger configured at 'info' would silently discard every request line —
// which is exactly the record this is here to keep.
const morganStream = {
  write: (line) => logger.info(line.trim(), { type: 'request' }),
}

// The Authorization header and any cookie carry the caller's JWT verbatim. Neither is
// ever written to disk; only whether one was present, which is what matters when reading
// back an access-denied line.
morgan.token('auth', (req) => (req.headers.authorization || req.headers.cookie ? 'yes' : 'no'))
morgan.token('user', (req) => (req.user ? `${req.user.id}:${req.user.role}` : 'anon'))

const requestLogger = morgan(
  ':remote-addr :method :url :status :res[content-length] - :response-time ms auth=:auth user=:user',
  { stream: morganStream },
)

module.exports = { logger, requestLogger, morganStream }
