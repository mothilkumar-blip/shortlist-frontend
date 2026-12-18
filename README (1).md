# Candidate Shortlisting Management System (FSD-10): Frontend

## Project overview
React single-page app for the Candidate Shortlisting Management System. Recruiters add candidates and move them through a fixed
hiring flow. HR monitors the whole process in a read-only dashboard.

    APPLIED -> SHORTLISTED -> REJECTED

The frontend does **not** define its own workflow. Every candidate returned by the backend carries `allowedNextStatuses`, and the
status buttons are rendered only from that list. REJECTED has an empty list, so it shows no buttons (final status).
All data comes from the Spring Boot + MongoDB backend. There is no mock or hardcoded data.

## Tech stack
React 18, Vite 5, JavaScript (ES modules), React Router DOM 6, Axios, plain CSS3 (no UI framework).

## User roles and permissions
| Feature | RECRUITER | HR |
|---|---|---|
| Register (public form creates RECRUITER only) | Yes | No |
| Log in | Yes | Yes |
| Dashboard | `/recruiter` | `/hr` |
| View candidate list, details and history | Yes | Yes |
| Add candidate | Yes | No |
| Update status (only to a value in `allowedNextStatuses`, with confirmation) | Yes | No |
| Statistics from `/api/candidates/summary` | No | Yes |

Route guards in the UI only decide what is shown. The backend still enforces every rule (401, 403, 409).
The HR account is created by the backend from `HR_EMAIL` and `HR_PASSWORD`, so there is no HR registration screen.

## Backend API used
Base URL comes from `VITE_API_URL`. All calls except register and login send `Authorization: Bearer <token>` (Axios interceptor).

| Method | Path | Used by |
|---|---|---|
| POST | /api/auth/register | Register page |
| POST | /api/auth/login | Login page |
| GET | /api/auth/me | Re-validates a saved session on page load |
| GET | /api/candidates | Both dashboards |
| GET | /api/candidates?status=APPLIED | HR status filter |
| GET | /api/candidates/{id} | Candidate details |
| POST | /api/candidates | Add Candidate (recruiter) |
| PATCH | /api/candidates/{id}/status | Status buttons (recruiter) |
| GET | /api/candidates/summary | HR statistics |

Recruiter statistics are counted from the candidate list, because `/summary` is HR-only on the backend.

## Database
The frontend has no database. Candidate and user data live in the backend's MongoDB collections `users` and `candidates`
(see the backend README for the schema).

## Run locally
Prerequisites: Node.js 18 or newer, and the backend running on http://localhost:8080 with MongoDB connected.

1. Start the backend first (see its README). Set `HR_EMAIL` and `HR_PASSWORD` in its `.env`: that is your HR login.
2. In this folder:

        npm install
        npm run dev

3. Open http://localhost:5173.

The backend allows `http://localhost:5173` and `http://localhost:3000` by default (`FRONTEND_URL`), so keep Vite on port 5173.

### Environment variable
`.env` (copy of `.env.example`):

    VITE_API_URL=http://localhost:8080

Use the backend's URL with no trailing slash. Vite reads it at build time, so restart `npm run dev` after changing it.
It holds no secrets: the JWT secret and passwords exist only in the backend.

## Demo / test checklist
1. Open `/register`, create a recruiter (password 8 to 64 characters). You land on the Recruiter Dashboard.
2. Add a candidate. It appears as **Applied**. Adding the same email again shows the duplicate-email error.
3. Click **Shortlist** and confirm. Then **Reject** and confirm. The row now shows "Final" and no buttons.
4. Open the candidate to see the status history (who changed it and when).
5. Log out and log in with the HR account. Stats and the list match, filters work, and there are no action buttons.
6. While logged in as HR, open `/recruiter`. You get "Access denied". As a recruiter, `/hr` is also denied.
7. Delete the token in browser storage or wait for it to expire (120 minutes by default). The next request returns you to login.

## Error handling
| Case | Behaviour |
|---|---|
| 400 | Backend validation message shown ("Invalid input: ...") |
| 401 on login | "Wrong email or password" |
| 401 elsewhere / expired JWT | Session cleared, redirect to login with a notice. The app also logs out when the token's `exp` is reached |
| 403 | "You do not have permission to do this." |
| 404 | "Candidate not found" page or toast |
| 409 | Duplicate email shown on the email field. Invalid or concurrent status change shows the backend message and reloads the data |
| Network / timeout | "Cannot reach the server..." message |

## Project structure
    src/
      components/   Sidebar, Navbar, ProtectedRoute, CandidateTable, StatusBadge, StatCard,
                    FilterBar, ConfirmModal, StatusChangeModal, EmptyState, Spinner, AuthShell, Icons
      pages/        Login, Register, RecruiterDashboard, HRDashboard, AddCandidate, CandidateDetails, NotFound
      services/     api.js (Axios + interceptors), authService.js, candidateService.js
      context/      AuthContext.jsx (session), ToastContext.jsx (notifications)
      routes/       AppRoutes.jsx
      utils/        constants, formatting, validators, JWT expiry helper
      styles/       global.css, dashboard.css, auth.css

## Security notes
- The JWT is kept in `localStorage` so the session survives a refresh. This is normal for a college project. A production app
  would prefer an HttpOnly cookie, which needs backend changes.
- React escapes all rendered values, and the app never uses `dangerouslySetInnerHTML`.
- Expiry handling: stored tokens are checked on load, `/api/auth/me` re-validates them (role comes fresh from the database),
  and any 401 on a protected call clears the session.

## Build and deploy
    npm run build      # output in dist/

This project is deployed on Vercel (build command `npm run build`, output directory `dist`).
`VITE_API_URL` must point to the deployed backend **before** building (it is set in `.env`, or in the Vercel project's Environment Variables).
`vercel.json` (and `public/_redirects` for Netlify/Render) make direct links such as `/hr` work after a refresh.
The backend's `FRONTEND_URL` environment variable on Render must be `https://shortlist-frontend-pied.vercel.app` (no trailing slash), otherwise the browser blocks requests with a CORS error.

## Live links
- Frontend (Vercel): https://shortlist-frontend-pied.vercel.app
- Backend (Render): https://shortlist-backend-sosu.onrender.com
- Backend repository: https://github.com/mothilkumar-blip/shortlist-backend

The backend runs on a free Render instance, so the first request after a period of inactivity can take about 50 seconds.
