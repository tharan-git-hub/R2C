# R2C – Code Snippet Manager
## Live Link
https://r2c-th.vercel.app/

![CI](https://github.com/tharan-git-hub/R2C/actions/workflows/ci.yml/badge.svg)

A full-stack developer tool for storing, searching, versioning, starring, forking, and sharing code snippets.
Built with **React + Vite + CodeMirror 6** on the frontend and **Node.js / Express 5 + MongoDB** on the backend.

## Architecture
```mermaid
flowchart LR
  User["Browser (React 19 + CodeMirror 6)"] -->|"HTTPS / REST + JWT"| API["Express 5 API (Zod + Rate Limit)"]
  API --> Auth["JWT Auth Middleware"]
  API --> DB[("MongoDB Atlas")]
  DB --- Users["Users"]
  DB --- Snippets["Snippets (Text Index, Stars, Forks)"]
  DB --- Revisions["SnippetRevisions"]
  DB --- ShareLinks["ShareLinks (TTL Auto-Expiry)"]
```

---

## Tech Stack
| Layer | Technologies |
|-------|--------------|
| Frontend | React 19, Vite, TailwindCSS 4, React Router 7, Axios, Lucide-React, react-syntax-highlighter (PrismLight) |
| Backend | Express 5, Mongoose 8, JWT authentication, bcryptjs, express-rate-limit, cors |
| Database | MongoDB |
| Dev Tools | Nodemon, ESLint, dotenv |

---

## Project Structure
```
R2C/
├─ backend/                 # Express API (also Vercel serverless compatible)
│  ├─ config/
│  │   └─ db.js            # Cached MongoDB connection
│  ├─ controllers/         # Route handlers (auth, snippets, user)
│  ├─ middleware/
│  │   └─ authMiddleware.js # Required & optional JWT auth
│  ├─ models/              # Mongoose models (User, Snippet with indexes & timestamps)
│  ├─ routes/
│  │   ├─ authRoutes.js
│  │   ├─ snippetRoutes.js
│  │   └─ userRoutes.js
│  ├─ .env                 # Environment variables (not committed)
│  ├─ .env.example
│  ├─ server.js            # Entry point & Express app export
│  ├─ vercel.json
│  └─ package.json
│
├─ frontend/                # React + Vite app
│  ├─ public/
│  │   └─ r2c-logo.png
│  ├─ src/
│  │   ├─ components/
│  │   │   ├─ Auth/        # Login, Register
│  │   │   ├─ Landing/     # Home, Features, Collection
│  │   │   ├─ Snippet/     # SnippetList, SnippetForm, SnippetView, CodeBlock
│  │   │   ├─ User/        # Dashboard, Profile
│  │   │   └─ Navbar.jsx
│  │   ├─ context/         # AuthContext (JWT validation & 401 handling)
│  │   ├─ Theme/           # ThemeContext (dark/light mode toggle)
│  │   ├─ utils/           # Shared language colors, extensions & downloads
│  │   ├─ index.css
│  │   ├─ main.jsx
│  │   └─ App.jsx          # Lazy-loaded routes & 404 fallback
│  ├─ .env.example
│  ├─ index.html
│  ├─ package.json
│  ├─ vercel.json
│  └─ vite.config.js
│
└─ README.md
```

---

## Getting Started

### Prerequisites
* Node.js >= 18
* MongoDB instance (local or Atlas)

### 1. Clone & install
```bash
git clone <repo-url>
cd R2C
# Backend
cd backend
npm install
# Frontend
cd ../frontend
npm install
```

### 2. Environment variables
Create **`backend/.env`** (copy from `backend/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/r2c
JWT_SECRET=your_jwt_secret_here
CORS_ORIGINS=http://localhost:5173,https://r2c-th.vercel.app
```

Create **`frontend/.env`** if needed (copy from `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000
```
In local development, Axios uses Vite's `/api` proxy (pointing to `VITE_API_URL || http://localhost:5000`). In production builds, Axios targets `VITE_API_URL` (defaulting to `https://r2c-2z91.onrender.com`).

### 3. Run development servers
```bash
# Terminal 1 – backend
cd backend
npm run dev        # starts on PORT (default 5000)

# Terminal 2 – frontend
cd frontend
npm run dev        # Vite dev server on http://localhost:5173
```

---

## Available Scripts
| Folder | Command | Description |
|--------|---------|-------------|
| backend | `npm run dev` | Start Express with Nodemon |
| backend | `npm start`   | Production start (`node server.js`) |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Production build (`dist/`) |
| frontend | `npm run preview` | Preview production build |
| frontend | `npm run lint` | ESLint check |

---

## API Endpoints (prefixed with `/api`)

### Health Check
| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Service health status (no auth) |
| GET | `/api/health` | Service health status under API prefix (no auth) |

### Auth (rate-limited: 20 req / 15 min)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user (returns 1h JWT) |
| POST | `/api/auth/login` | Login (returns 1h JWT) |

### User (protected)
| Method | Path | Description |
|--------|------|-------------|
| PUT | `/api/user/profile` | Update whitelisted profile fields |
| GET | `/api/user/dashboard` | User profile & snippets (sorted newest first) |

### Snippets
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/snippets` | none | List public snippets with search, filter, sort & pagination: `?q=&language=&tags=&sort=&page=&limit=&meta=true` |
| GET | `/api/snippets/my-snippets` | required | Current user's snippets (same query params as above) |
| POST | `/api/snippets` | required | Create snippet |
| GET | `/api/snippets/:id` | optional | Get public snippet, or own private snippet (includes `starCount`, `isStarred`, `forkCount`) |
| PUT | `/api/snippets/:id` | required | Update own snippet (automatically saves a revision snapshot) |
| DELETE | `/api/snippets/:id` | required | Delete own snippet along with revisions and share links |
| GET | `/api/snippets/:id/revisions` | optional | List revision history snapshots (newest first) |
| POST | `/api/snippets/:id/star` | required | Toggle star on a public or owned snippet |
| POST | `/api/snippets/:id/fork` | required | Fork a public or owned snippet into your account |
| POST | `/api/snippets/:id/share-links` | required | Create an expiring private share link (owner only, 1h–30d) |
| GET | `/api/snippets/:id/share-links` | required | List active non-expired share links (owner only) |
| DELETE | `/api/snippets/:id/share-links/:token` | required | Revoke a share link (owner only) |
| GET | `/api/snippets/shared/:token` | none | Fetch snippet via valid expiring share token (`410` if expired) |

Full OpenAPI 3.0 specification: [backend/openapi.yaml](backend/openapi.yaml).

**Query params for listing endpoints:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `q` | string | — | Search title, description, code, tags (uses text index with relevance weights; falls back to substring match) |
| `language` | string | — | Exact language filter (case-insensitive) |
| `tags` | string | — | Comma-separated tags filter (OR match) |
| `sort` | enum | `newest` | `newest`, `oldest`, `title_asc`, `title_desc`, `relevance` (requires `q`) |
| `page` | int | `1` | Page number (≥1) |
| `limit` | int | `9` (with `meta=true`) | Page size (≤100) |
| `meta` | enum | `false` | `true` returns `{ snippets, pagination: { page, limit, total, totalPages } }` |

Protected routes expect `Authorization: Bearer <token>`.

---

## Deployment
* **Frontend**: Deploy `frontend/` to Vercel (`vercel.json` rewrites SPA routes to `index.html`). Set `VITE_API_URL` to your deployed backend URL.
* **Backend**: Deploy `backend/` to Render (`npm start`) or Vercel serverless (`vercel.json` routes to `server.js`, which exports the Express app and caches MongoDB connections). Set `MONGO_URI`, `JWT_SECRET`, and `CORS_ORIGINS`.

---

## License
ISC – feel free to use and modify.
