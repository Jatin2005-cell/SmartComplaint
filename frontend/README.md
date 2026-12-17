# ResolveIQ Frontend

React + Vite + Tailwind frontend for the AI Smart Complaint & Maintenance System.

## Setup (PowerShell)
1. Extract the ZIP so `frontend/` sits beside `backend/`.
2. `cd frontend`, then `npm install` (this also creates `package-lock.json`).
3. `Copy-Item .env.example .env` and fill in:
   - `VITE_API_URL` – default `http://localhost:5000/api`
   - `VITE_SUPABASE_URL` – your Supabase project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` – the publishable/anon key only (never a service-role key)
4. Start the backend, then `npm run dev` and open http://localhost:5173.
5. `npm run build` makes a production bundle in `dist/`.

The backend must allow CORS from `http://localhost:5173`.

## Endpoints used
`POST/GET /complaints`, `GET /complaints/:id`, `PATCH /complaints/:id/status` (body `{status, comment?}`), `GET /staff/complaints`.

## Assumptions to verify (not yet tested against your project)
- Profiles are read from a Supabase table `profiles` (`id`, `full_name`, `role`, `department`) using RLS. Change `src/context/AuthContext.jsx` if yours differs.
- API responses are accepted as a bare value or wrapped in `data` / `complaint` / `complaints` (`src/services/api.js`).
- Complaint fields read: `id, title, description, category, severity, priority_score, status, created_at, resolved_at`, and department as `department` / `department_name` / `departments.name`.
- Status history is read from `status_history`, `history` or `complaint_status_history` on the complaint. If the backend doesn’t return it, the page says so.
- The status `comment` field is sent only when filled in; confirm the controller accepts it.

## Awaiting backend support
- Assignment UI is disabled (needs eligible-staff endpoint and request body).
- Server-side pagination (list endpoints return everything; filtering is client-side).
- Profile editing and notifications.
- Admin/authority see the staff queue only.

## Verification status
Written but not built or run: auth, API calls and Supabase RLS have not been tested against your real services.
