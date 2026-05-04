# Java Journey

Java Journey is an interactive Java learning app for beginners. It now includes a lightweight Node backend, server-backed sessions, Google sign-in support, and saved progress per user in SQLite.

## Mobile Release Direction

This repo is now scaffolded toward Google Play and Apple App Store release with:

- [capacitor.config.json](/C:/Users/Administrator/Documents/New%20project/capacitor.config.json)
- [manifest.json](/C:/Users/Administrator/Documents/New%20project/manifest.json)
- [sw.js](/C:/Users/Administrator/Documents/New%20project/sw.js)
- release docs in [release](/C:/Users/Administrator/Documents/New%20project/release)

Before actual store submission, you still need a hosted production backend, native platform projects, real store assets, and developer account setup.

Use [config.example.js](/C:/Users/Administrator/Documents/New%20project/config.example.js) as the template for production-ready config values.

## What It Includes

- Short Java lessons for variables, if statements, loops, methods, arrays, objects, `ArrayList`, inheritance, and exceptions
- A guided practice flow with quizzes, output prediction, concept matching, bug fixing, and coding challenges
- Practice-step locking so students move through each topic in order
- Personalized session feedback that points out strengths and weak spots
- Dashboard, lessons, practice, projects, and progress pages
- Google sign-in plus a simple email fallback for local development
- Persistent user progress stored in a SQLite database on the backend instead of only in the browser

## Run The App

1. Open a terminal in this folder.
2. Install dependencies once:

```powershell
npm install
```

3. Create a local configuration file if needed:

```powershell
copy config.example.js config.js
```

4. Start the backend:

```powershell
npm start
```

5. Open the app:

[http://localhost:3000/index.html](http://localhost:3000/index.html)

## Notes for reviewers

- This repo is a full-stack app with frontend and backend together.
- The backend is served from `server.js`, and persistent state is stored in `data/app.db`.
- `config.js` is ignored so local credentials or settings stay private.

## Verification

```powershell
npm run check
npm run smoke
npm run validate:config
npm run mobile:doctor
```

## Google Sign-In Setup

To use Google login successfully:

1. Open your Google Cloud OAuth client settings.
2. Add this origin to `Authorized JavaScript origins`:

```text
http://localhost:3000
```

3. Keep your Google client ID in [config.js](/C:/Users/Administrator/Documents/New%20project/config.js).

## Backend Notes

- The backend entry point is [server.js](/C:/Users/Administrator/Documents/New%20project/server.js).
- User/session/progress data is stored in `data/app.db`.
- Sessions are stored in an HTTP-only cookie.
- Google sign-in is verified on the server before a session is created.
- Basic security headers and simple auth rate limiting are enabled in the Node server.
- The app includes a web manifest and service worker registration for installability groundwork.

## Next Industry-Standard Upgrades

- Replace the direct SQLite access layer with PostgreSQL or SQLite plus an ORM
- Add passwordless email auth or remove the local email fallback
- Add analytics, test coverage, and monitoring
- Add a real Java execution sandbox so students can run code
- Add native Android and iOS projects with Capacitor
- Replace placeholder support/privacy URLs with production URLs
- Review whether Sign in with Apple is required for iOS release
