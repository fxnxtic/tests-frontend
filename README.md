# Tests Frontend

A student testing platform frontend. Students browse published tests, start timed attempts, and review results. Teachers create and manage tests with questions. Admins oversee users, subjects, and platform stats.

## Roles

| Role      | Capabilities                                         |
|-----------|------------------------------------------------------|
| Student   | Browse catalog, search/filter, start/submit attempts, review results |
| Teacher   | Create/edit/publish tests, manage questions (4 types), view student results |
| Admin     | Manage users, subject tree, platform dashboard       |

## Stack

| Layer        | Technology                                       |
|--------------|--------------------------------------------------|
| Framework    | React 19                                        |
| Build        | Vite 6                                          |
| Language     | TypeScript 5.7                                  |
| Styling      | Tailwind CSS v4 + OKLCH palette                 |
| Components   | shadcn/ui v4 (base-nova / @base-ui/react)       |
| Animations   | Magic UI (FlickeringGrid)                       |
| Data Fetching| TanStack React Query v5                         |
| HTTP Client  | Axios (JWT interceptors + refresh)              |
| Forms        | react-hook-form + zod validation                |
| Auth         | JWT (access + refresh tokens)                   |
| Drag & Drop  | @hello-pangea/dnd                               |
| Toasts       | sonner                                          |

## Architecture

```
Pages              — route-level components per role/domain
  ↓
Contexts           — AuthContext (login/register/logout/profile)
  ↓
API modules        — typed client functions per domain
  ↓
Axios Client       — JWT interceptor, refresh flow, base URL
  ↓
Backend API        — http://localhost:8081/api/v1
```

Pages use React Query for server state. The axios interceptor automatically attaches `Authorization: Bearer <access_token>` and refreshes expired tokens via `/auth/refresh`.

## Service Domains

| Domain    | Pages                                                  |
|-----------|--------------------------------------------------------|
| auth      | Login, Register, Redirect                              |
| tests     | Catalog, TestDetail, TeacherTests, TeacherTestForm     |
| questions | TeacherTestDetail (create/edit/reorder/delete)         |
| attempts  | Attempt (timer + answers), Review, MyAttempts          |
| admin     | Dashboard, Users, Subjects                             |

## API

Base: `http://localhost:8081/api/v1` — configured via `VITE_API_URL` env var.

Auth: `Authorization: Bearer <access_token>` (set automatically by axios interceptor).

Key endpoints:
- `POST /auth/register` / `/login` / `/refresh`
- `GET /subjects` — subject tree
- `GET /tests` — paginated published catalog (student) or all tests (teacher)
- `POST /tests/:id/attempts` — start attempt
- `GET /attempts/:id/questions` — fetch questions (no correct flags)
- `PUT /attempts/:id/answers/:qid` — save answer
- `POST /attempts/:id/submit` — submit & score
- `GET /attempts/:id/review` — results with correct answers

## Getting Started

```bash
npm install
cp .env.example .env   # or edit .env directly
npm run dev
# Dev server: http://localhost:5173
```

Backend must be running at `http://localhost:8081`.

## Development

```bash
npm run dev          # Start dev server with HMR
npm run build        # Production build to dist/
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript compiler check
```

## Layout

```
src/
├── api/                 # Axios client + typed API modules
│   ├── client.ts        # Axios instance, JWT interceptor, refresh
│   ├── auth.ts
│   ├── tests.ts
│   ├── attempts.ts
│   ├── subjects.ts
│   ├── users.ts
│   └── admin.ts
├── components/
│   ├── auth/            # ProtectedRoute
│   ├── layout/          # AppLayout, AuthLayout
│   ├── magicui/         # FlickeringGrid
│   └── ui/              # shadcn/ui primitives (21 components)
├── contexts/            # AuthContext, QueryProvider
├── lib/                 # cn() utility
├── pages/               # Route-level components
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── RedirectPage.tsx
│   ├── CatalogPage.tsx
│   ├── TestDetailPage.tsx
│   ├── AttemptPage.tsx
│   ├── ReviewPage.tsx
│   ├── MyAttemptsPage.tsx
│   ├── TeacherTestsPage.tsx
│   ├── TeacherTestFormPage.tsx
│   ├── TeacherTestDetailPage.tsx
│   ├── TestAttemptsPage.tsx
│   ├── AdminDashboardPage.tsx
│   ├── AdminUsersPage.tsx
│   └── AdminSubjectsPage.tsx
├── types/
│   └── api.ts            # Shared TypeScript types
├── App.tsx               # Router + providers
├── main.tsx              # Entry point
└── index.css             # Tailwind + OKLCH palette + Geist font
```
