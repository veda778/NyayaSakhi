# NyayaSakhi — Frontend

AI-powered legal awareness and women's empowerment platform for India. This is the frontend only (Next.js 16, React 19, Tailwind CSS v4, SWR). It is built to connect to a separate Python FastAPI backend.

## Run locally

```bash
pnpm install          # or npm install
cp .env.example .env.local
pnpm dev              # http://localhost:3000
```

With `NEXT_PUBLIC_API_BASE_URL` empty, the feature modules run on mock data and **authentication stays disabled** (never simulated). Set the URL to your FastAPI server to enable it.

Production: `pnpm build && pnpm start`, or deploy the folder to any Node host. No platform-specific services are used.

## Project structure

```
app/
  page.tsx                 Landing page
  (auth)/                  login, register, forgot-password, reset-password, auth/callback
  (app)/                   App shell with sidebar
    dashboard/  profile/   Protected (redirect to /login)
    schemes/ assistant/ emergency/ documents/ languages/   Public; personal sections require sign-in
components/                UI grouped by feature (auth, schemes, assistant, emergency, documents, …)
lib/
  config.ts                Env-driven runtime config
  api/client.ts            fetch wrapper (cookies, timeouts, FastAPI error parsing, Accept-Language)
  api/endpoints.ts         Every backend path in one place
  api/types.ts             Request/response contracts → mirror as Pydantic models
  services/                auth.ts (never mocked) + feature services with mock fallback
  mocks/data.ts            Fixtures used only when the backend is unavailable
  i18n/                    Dictionaries (en, hi, kn, te, ta, mr, bn, ml) and provider
hooks/use-session.ts       Session from GET /auth/me
```

To replace mock data, implement the matching FastAPI route and set `NEXT_PUBLIC_USE_MOCK_API=false`. No UI changes are needed as long as responses match `lib/api/types.ts`.

## Backend contract

Base: `NEXT_PUBLIC_API_BASE_URL` (e.g. `http://localhost:8000/api/v1`). Errors should use FastAPI's `{ "detail": "..." }` shape.

### Sessions & CORS

The frontend sends `credentials: 'include'` and never stores tokens in JavaScript. The backend should:

- Set an **HttpOnly, Secure, SameSite** session cookie on login/register/OTP verify/Google callback.
- Enable CORS for the frontend origin with `allow_credentials=True`.
- Use `SameSite=None; Secure` if the API is on a different site than the frontend, or serve both under one domain (e.g. `api.example.in` + `example.in` with `SameSite=Lax`).

| Method | Path | Body → Response |
| --- | --- | --- |
| POST | `/auth/register` | `RegisterRequest` → `{ user }` |
| POST | `/auth/login` | `{ email, password }` → `{ user }` |
| POST | `/auth/logout` | — → 204 |
| GET | `/auth/me` | → `User` or 401 |
| GET | `/auth/google/login?redirect_uri=` | Starts OAuth; after success set cookie and redirect to `redirect_uri` (frontend `/auth/callback?next=…`). On failure append `&error=message`. |
| POST | `/auth/otp/request` | `{ phone }` (E.164 `+91…`) → `{ request_id, expires_in_seconds }` |
| POST | `/auth/otp/verify` | `{ phone, otp, request_id }` → `{ user }` |
| POST | `/auth/forgot-password` | `{ email }` → 204 (always, to avoid account enumeration) |
| POST | `/auth/reset-password` | `{ token, new_password }` → 204. Email link: `${SITE_URL}/reset-password?token=…` |
| PATCH | `/users/me` | `UpdateProfileRequest` → `User` |
| POST | `/users/me/change-password` | `{ current_password, new_password }` → 204 |
| DELETE | `/users/me` | → 204 |
| GET | `/dashboard/summary` | → `DashboardSummary` |
| POST | `/schemes/eligibility` | `EligibilityProfile` → `{ schemes: Scheme[], total }` |
| POST | `/legal-assistant/chat` | `{ conversation_id?, message, language }` → `{ conversation_id, message }` (RAG + LLM; include `citations`) |
| GET | `/emergency/helplines` | → `Helpline[]` |
| POST | `/emergency/sos` | `{ latitude, longitude, accuracy_m }` → `{ alert_id, notified_contacts }` (auth) |
| GET/POST | `/emergency/contacts` | list / create `TrustedContact` (auth) |
| DELETE | `/emergency/contacts/{id}` | (auth) |
| GET | `/documents` | → `UserDocument[]` (auth) |
| POST | `/documents/upload` | multipart `file` (PDF/JPG/PNG/WEBP ≤ 10 MB) → `UserDocument` (auth) |
| GET | `/documents/{id}/explanation` | → `DocumentExplanation` (auth) |
| DELETE | `/documents/{id}` | (auth) |
| GET | `/documents/checklists` | → `DocumentChecklist[]` |

Every request includes an `Accept-Language` header with the user's selected language code. The backend must re-validate all input and enforce ownership on every user resource.

## Adding a language

Add the language to `languages` in `lib/i18n/dictionaries.ts`, add its code to `LanguageCode` in `lib/api/types.ts`, and add a dictionary. Missing keys fall back to English.
