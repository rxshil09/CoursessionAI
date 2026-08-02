# 🎓 CoursessionAI

> **Transform public YouTube playlists into structured, interactive course experiences powered by Google Gemini AI.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://coursession-ai-blond.vercel.app/)
[![Backend Status](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://coursessionai-fzcc.onrender.com/api/health)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

---

## 🌟 Overview

**CoursessionAI** takes raw YouTube playlists and converts them into full-fledged Learning Management System (LMS) courses. Users can import any public playlist, watch embedded videos, track watch progress, maintain daily learning streaks, generate AI video summaries, take interactive AI-generated quizzes, chat with an AI tutor, take timestamped notes, bookmark key moments, and claim shareable completion certificates.

---

## ✨ Features

- 📺 **Instant Playlist Import**: Turn any public YouTube playlist link into an interactive course with modules and lesson tracking.
- 🤖 **AI-Powered Learning Suite (Google Gemini)**:
  - 📝 **AI Video Summarizer**: Generate concise, structured summaries for any video lesson.
  - 🧪 **AI Quiz Generator**: Test comprehension with interactive 3-question quizzes generated dynamically from lesson content.
  - 💬 **AI Tutor Chat**: Chat with a context-aware AI tutor directly in the course sidebar.
  - 🧩 **AI Chapter Reordering**: Automatically group and reorder raw videos into logical course chapters.
- 📈 **Progress & Gamification**:
  - Track course completion percentages.
  - 🔥 Maintain daily learning streaks.
- 📝 **Notes & Timestamp Bookmarks**: Save notes and bookmark specific timestamps while watching.
- 🎓 **Verified Completion Certificates**: Earn and share custom course certificates upon reaching 100% completion.
- 🔐 **Authentication**: User authentication powered by Clerk React SDK and backend synchronization.

---

## 🛠️ Tech Stack

| Domain | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, React Router 7, TanStack Query 5, Tailwind CSS 4, Lucide Icons |
| **Backend** | Node.js (ESM), Express 4, REST Controllers |
| **Database** | Neon Serverless PostgreSQL (`@neondatabase/serverless`) |
| **AI Integration** | Google Gemini API (`@google/genai`) |
| **External APIs** | YouTube Data API v3 |
| **Authentication** | Clerk React + `@clerk/express`, Svix Webhooks |
| **Hosting** | Vercel (Frontend), Render (Backend), Neon (Database) |

---

## 📁 Repository Structure

```text
CoursessionAI/
├── client/                     # React + Vite Frontend Application
│   ├── src/
│   │   ├── components/        # Reusable UI widgets (Quiz, Summary, Chat, Notes, Certificate)
│   │   ├── hooks/             # TanStack Query custom hooks
│   │   ├── lib/               # Axios API client & toast store
│   │   ├── pages/             # App pages (Dashboard, CourseView, Settings, Profile, Certificates)
│   │   └── App.jsx            # Application routing & Clerk setup
│   └── vite.config.js
│
├── server/                     # Express.js Backend API
│   ├── src/
│   │   ├── controllers/       # Route controllers & SQL handlers
│   │   ├── db/                # Neon SQL client & migrations
│   │   ├── middleware/        # Clerk authentication middleware
│   │   ├── routes/            # Express endpoint definitions
│   │   ├── services/          # Gemini AI & YouTube Data API integrations
│   │   └── index.js           # Server entry point
│   └── package.json
│
└── README.md
```

---

## 🔑 Environment Variables

To run CoursessionAI locally or in production, configure the following environment files:

### Frontend (`client/.env`)
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:3001
```

### Backend (`server/.env`)
```env
DATABASE_URL=postgresql://user:password@neon.tech/dbname?sslmode=require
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

## 🚀 Quick Start (Local Setup)

### 1. Clone Repository
```bash
git clone https://github.com/rxshil09/CoursessionAI.git
cd CoursessionAI
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Run Database Migrations
```bash
cd server && npm run migrate
```

### 4. Start Development Servers

**Terminal 1 — Backend API**
```bash
cd server && npm run dev
```

**Terminal 2 — Frontend App**
```bash
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌐 Deployment

- **Frontend**: Deploy `client/` folder on [Vercel](https://vercel.com/) with environment variables `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_API_URL`.
- **Backend**: Deploy `server/` folder on [Render](https://render.com/) with Node environment settings and database connection strings.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
