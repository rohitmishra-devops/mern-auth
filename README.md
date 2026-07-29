# MERN Auth App — Access Token + Refresh Token System

A minimal MERN stack app implementing a two-token authentication system:
a short-lived **access token** (15 min) and a long-lived **refresh token** (7 days).

## How it works

- **Access token**: JWT, 15-minute expiry. Sent by the frontend in the
  `Authorization: Bearer <token>` header on every protected request. Kept only
  in memory on the frontend (not localStorage), so it's cleared on refresh
  and isn't readable by injected scripts.
- **Refresh token**: JWT, 7-day expiry. Stored in an **httpOnly cookie**
  (so client-side JS can never read it) and also saved on the User document
  in MongoDB. When the access token expires, the frontend silently calls
  `/api/auth/refresh-token`; the backend checks the cookie's token against
  the one stored in the DB, and if it matches, issues a new access token
  **and rotates the refresh token** (replaces the old one). This means a
  leaked refresh token becomes useless once the real user refreshes again,
  and logout can immediately invalidate it server-side.
- **Dashboard route** (`/api/auth/dashboard`) is protected by middleware
  that verifies the access token before returning any data.

## Project structure
