// Root launcher, so the project starts with `npm install && node app.js`.
//
// It builds the React frontend if there is no build yet, then boots backend/app.js,
// which serves the API, the uploads, the Socket.IO chat and the built app from one port.
// On the campus cloud the node simply runs `npm start`, so doing the build here is what
// makes a fresh upload come up as a working site without any extra step.
const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const DIST_INDEX = path.resolve(__dirname, 'dist', 'index.html')

if (!fs.existsSync(DIST_INDEX)) {
  console.log('No frontend build found — running `npm run build` first...')
  try {
    execSync('npm run build', { cwd: __dirname, stdio: 'inherit' })
  } catch {
    // A failed build must not stop the API from coming up: the server still serves
    // /api, and `npm run dev` remains available for the frontend.
    console.error('Frontend build failed. Starting the API anyway — run `npm run build` manually.')
  }
}

require('./backend/app')
