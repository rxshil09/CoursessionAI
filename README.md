# CoursessionAI

CoursessionAI is a full-stack web application that transforms public YouTube playlists into structured learning management system (LMS) course experiences. Signed-in users can import playlists, navigate structured course/video modules, watch embedded videos, track progress and daily learning streaks, generate AI video summaries, solve AI-generated quizzes, interact with a contextual AI tutor, take timestamped notes and bookmarks, organize courses with tags and pins, and claim completion certificates.

---

## Technical Overview & System Architecture

The application follows a decoupled client-server architecture with a SQL-first relational database and external integrations for AI and video metadata ingestion.

```text
React 19 SPA (Vite)
       │
       │  Axios Client (Clerk Bearer Token)
       ▼
Express 4 REST API (Node ESM)
       │
       ├───────────────────┬───────────────────┬───────────────────┐
       ▼                   ▼                   ▼                   ▼
Neon Postgres DB     Clerk Auth & Svix     YouTube Data API    Google Gemini API
 (Raw SQL Access)      (Webhook Sync)      (Playlist Fetch)    (AI Learning Tools)
```

### Architectural Subsystems

1. **Frontend Application Layer**
   - Built with React 19, Vite 7, React Router 7, and Tailwind CSS 4.
   - Client state and server cache synchronization managed via TanStack Query 5 (`useQuery`, `useMutation`).
   - Authentication UI integrated using `@clerk/clerk-react`.

2. **Backend API Layer**
   - Built with Node.js (ESM) and Express 4.
   - Structured into routes, controllers, middleware, and external service clients.
   - Authentication middleware (`clerkAuth` and `requireAuth`) verifies Clerk JWT tokens and validates user authorization on protected routes.

3. **Data Access & Persistence Subsystem**
   - Database: Serverless PostgreSQL hosted on Neon.
   - Data access utilizes `@neondatabase/serverless` executing raw SQL queries without an ORM layer.
   - Migration runner (`server/src/db/migrate.js`) executes versioned SQL scripts sequentially.

4. **External Integrations**
   - **YouTube Data API v3**: Fetches playlist snippets, video items, and durations for course ingestion.
   - **Google Gemini API**: Powers video summarization, structured quiz generation, AI tutor chat, and AI course module reorganization.
   - **Clerk & Svix Webhooks**: Handles user lifecycle events (`user.created`, `user.updated`, `user.deleted`) to maintain synchronicity between Clerk user accounts and local PostgreSQL records.

---

## Detailed Data Flows

### 1. Playlist Import & Ingestion Pipeline
1. Client submits a YouTube playlist URL to `POST /api/courses`.
2. Backend validates the user via `requireAuth` middleware.
3. Backend calls `server/src/services/youtube.js` to retrieve playlist metadata, items, and video durations from the YouTube Data API v3.
4. Course details, default module structures, and video records are inserted into PostgreSQL.
5. If requested, `server/src/services/courseAi.js` invokes Gemini AI to generate module groupings and optimize video ordering.

### 2. Progress & Streak Tracking Engine
1. When a user marks a video as watched via `POST /api/progress`, the server upserts a record in the `progress` table.
2. The server computes overall course progress and updates `last_watched_video_id` and `last_watched_at` on the `courses` record.
3. The server updates the `streaks` table for the user's current date, tracking watch count and duration.

### 3. AI Learning Tools Workflow
- **Summarization**: `POST /api/summaries/:videoId/generate` retrieves video metadata and invokes Gemini API to generate structured markdown summaries.
- **Quiz Generation**: `POST /api/quizzes/generate` invokes Gemini API to return a structured JSON payload containing 3 multiple-choice questions.
- **AI Tutor Chat**: `POST /api/chat` sends user prompt and video context to Gemini API, storing conversational history in `chat_messages`.

---

## Database Schema & Data Model

The PostgreSQL database consists of 13 primary relational tables:

- `users`: User identity records synchronized with Clerk (`id`, `clerk_id`, `email`, `display_name`, `avatar_url`, `playback_speed`).
- `courses`: Imported YouTube course metadata (`id`, `user_id`, `playlist_url`, `title`, `description`, `thumbnail_url`, `is_pinned`, `ai_generate_video_order`, `ai_generate_chapters`).
- `modules`: Chapter groupings within a course (`id`, `course_id`, `title`, `description`, `order_index`).
- `videos`: Individual video lessons (`id`, `course_id`, `module_id`, `youtube_id`, `title`, `description`, `duration`, `thumbnail_url`, `order_index`).
- `progress`: Per-user video watch state (`id`, `user_id`, `video_id`, `is_watched`, `last_position`, `completed_at`).
- `bookmarks`: Timestamped video markers (`id`, `user_id`, `video_id`, `timestamp`, `note`).
- `streaks`: Daily user activity tracking (`id`, `user_id`, `date`, `watch_count`, `watch_seconds`).
- `quizzes`: Generated quiz definitions (`id`, `video_id`, `user_id`, `questions`).
- `quiz_attempts`: User quiz submissions and scores (`id`, `quiz_id`, `user_id`, `answers`, `score`).
- `video_summaries`: Cached AI video summaries (`id`, `video_id`, `summary`).
- `chat_messages`: Contextual AI tutor conversation history (`id`, `user_id`, `video_id`, `role`, `content`).
- `tags` & `course_tags`: Categorization system for organizing courses.
- `certificates`: Completion records generated when a course reaches 100% completion (`id`, `user_id`, `course_id`, `certificate_uid`, `completed_at`).

---

## API Endpoints Reference

### Authentication & Health
- `GET /api/health` — Service status check
- `POST /api/auth/callback` — Webhook listener for Clerk user synchronization
- `POST /api/auth/sync` — Direct frontend user synchronization

### Courses & Videos
- `GET /api/courses` — Retrieve user courses (supports search, tags, pinning)
- `POST /api/courses` — Import YouTube playlist into a course
- `GET /api/courses/:id` — Retrieve course details, modules, and videos
- `PATCH /api/courses/:id` — Update course metadata or pinned status
- `DELETE /api/courses/:id` — Delete a course and associated records
- `GET /api/courses/last-watched` — Get user's most recently watched course

### Progress & Streaks
- `GET /api/progress/:courseId` — Retrieve course progress
- `POST /api/progress` — Update video watch status and position
- `GET /api/streaks` — Retrieve daily watch streak statistics

### AI Tools & Learning
- `GET /api/summaries/:videoId` — Fetch video summary
- `POST /api/summaries/:videoId/generate` — Generate AI summary
- `GET /api/quizzes/:videoId` — Fetch video quiz
- `POST /api/quizzes/generate` — Generate AI quiz
- `POST /api/quizzes/:quizId/submit` — Submit quiz answers
- `GET /api/chat/:videoId` — Fetch chat history for video
- `POST /api/chat` — Send message to AI tutor

### Certificates & User Profile
- `GET /api/certificates` — Retrieve user certificates
- `POST /api/certificates/claim` — Claim certificate for completed course
- `GET /api/certificates/verify/:uid` — Public certificate verification
- `GET /api/profile` — Fetch user profile
- `PATCH /api/profile` — Update profile settings

---

## Repository Structure

```text
CoursessionAI/
├── client/                     # Frontend Application
│   ├── src/
│   │   ├── components/        # UI components (Quiz, Summary, Chat, Notes, Certificate)
│   │   ├── hooks/             # Custom React Query hooks
│   │   ├── lib/               # Axios API client setup and toast store
│   │   ├── pages/             # Route pages (Dashboard, CourseView, Settings, Profile)
│   │   └── App.jsx            # React router and Clerk auth provider
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Backend API Application
│   ├── src/
│   │   ├── controllers/       # Controller handlers and business logic
│   │   ├── db/                # SQL queries, connection pool, and migrations
│   │   │   └── migrations/    # Sequential SQL schema migrations
│   │   ├── middleware/        # Clerk authentication middleware
│   │   ├── routes/            # Express route declarations
│   │   ├── services/          # Gemini AI and YouTube Data API service layers
│   │   ├── env.js             # Environment loader configuration
│   │   └── index.js           # Express application initialization
│   └── package.json
│
├── docs/                       # Project documentation & codebase audit reports
│   └── CODEBASE_AUDIT_REPORT.md
├── .env.example                # Template for environment variables
└── README.md
```

---

## Environment Variables Configuration

### Frontend Configuration (`client/.env`)
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:3001
```

### Backend Configuration (`server/.env`)
```env
DATABASE_URL=postgresql://user:password@host.neon.tech/dbname?sslmode=require
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...
YOUTUBE_API_KEY=AIzaSy...
GEMINI_API_KEY=AIzaSy...
AI_RATE_LIMIT_MAX=50
CLIENT_URL=http://localhost:5173
PORT=3001
```

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database (or Neon serverless instance)
- Clerk account
- Google Cloud API key with YouTube Data API v3 enabled
- Google Gemini API key

### Installation

1. **Clone Repository**
   ```bash
   git clone https://github.com/rxshil09/CoursessionAI.git
   cd CoursessionAI
   ```

2. **Install Dependencies**
   ```bash
   npm run install:all
   ```

3. **Configure Environment Files**
   Create `client/.env` and `server/.env` based on `.env.example`.

4. **Run Database Migrations**
   ```bash
   cd server && npm run migrate
   ```

5. **Start Servers**
   - Backend: `cd server && npm run dev`
   - Frontend: `cd client && npm run dev`

Open `http://localhost:5173` to access the application.
