# AKTU PYQ Portal
MERN portal: previous year question papers search, view aur download. AKTU se officially affiliated nahi.

**Stack:** React (Vite), Express, MongoDB Atlas, Cloudinary, Brevo (email).

## Features
- Public: dependent dropdown search, subject name/code search, filters, PDF view/download, contact
- Student: register, email verification, login, password reset, profile, favorites, history
- Admin: master data, PDF upload/replace/delete, invite, permissions, logs

## Folders
`backend/` (config, models, routes, middleware, services, validators, tests), `frontend/src/` (pages, components, hooks, services)

## Local setup
1. Atlas cluster aur database user banayein. Cloudinary mein "Allow delivery of PDF and ZIP files" on karein.
2. `cd backend && npm install`, `.env.example` ko `.env` mein copy karke bharein.
3. `npm run seed` (Super Admin), phir `npm run dev`.
4. Doosre terminal mein `cd frontend && npm install && npm run dev`.
5. Test: `cd backend && npm test`

## Environment variables (backend)
| Name | Kaam |
|---|---|
| PORT, NODE_ENV | server port, development ya production |
| CLIENT_URL | frontend ka URL (end mein / nahi) |
| MONGODB_URI | Atlas connection string |
| JWT_SECRET | 32+ random characters |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | PDF storage |
| SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD | sirf seed ke liye |
| BREVO_API_KEY, MAIL_FROM | emails (production mein zaroori) |
| TRUST_PROXY | proxy hops, local mein 0 |

## API (sab /api ke neeche)
POST/PUT/PATCH/DELETE par `X-XSRF-TOKEN` header zaroori.

- Master: `GET|POST /courses`, `PUT|DELETE /courses/:id` (yahi exam-years, branches, semesters, subjects ke liye), `GET /admin/courses` (inactive samet)
- Papers: `GET /pyq`, `GET /pyq/:id`, `/pyq/:id/view`, `/pyq/:id/download`, `/pyq/popular-subjects`
- Papers admin: `GET /pyq/admin/all`, `POST /pyq`, `PUT|DELETE /pyq/:id`, `PUT /pyq/:id/file`
- Student: `POST /student/{register,verify-email,resend-verification,login,logout,forgot-password,reset-password,change-password}`, `GET|PUT /student/profile`, `GET /student/{favorites,download-history,recent}`, `POST|DELETE /student/favorites/:paperId`
- Admin: `POST /admin/{login,logout,forgot-password,reset-password,change-password,invite}`, `GET /admin/{profile,stats,users,logs,messages}`, `PATCH /admin/users/:id/{status,permissions}`
- `POST /contact`, `GET /health`

## Deployment
1. Code GitHub par push karein. `git status` se check karein ki `.env` shamil nahi hai.
2. **Render:** New Web Service, Root Directory `backend`, Build `npm install`, Start `npm start`. Env variables dashboard mein daalein, `NODE_ENV=production`, `TRUST_PROXY=1`.
3. **Atlas Network Access:** Render service ke outbound IPs allow karein.
4. **Vercel:** Import repo, Root Directory `frontend`, preset Vite. Pehle `vercel.json` mein apna Render URL likhein.
5. Vercel URL ko Render ke `CLIENT_URL` mein daal kar redeploy karein.
6. Super Admin: apne computer par production `MONGODB_URI` ke saath `npm run seed`.

### Deploy ke baad check
Login, email links, PDF upload (badi file bhi), view, download, aur rate limit.

## Pending
Database wale automated tests, end-to-end testing, master data list mein search aur pages, screenshots.
