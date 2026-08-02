# CoursessionAI - Future Scope & Product Roadmap

This document outlines the architectural enhancements and feature expansions planned for the next phases of CoursessionAI. These points are highly valuable for system design discussions in engineering interviews, demonstrating your ability to scale applications and plan product development.

---

## 1. Scale & Performance Engineering

### Asynchronous Ingestion Pipeline
*   **Current Limit**: When a user imports a playlist, the Express server synchronously fetches playlist details, items, and durations, insert course rows, and requests Gemini suggestions in a single HTTP request cycle. This can time out on large playlists (100+ videos).
*   **Future Scope**: Transition to an asynchronous event-driven model.
    *   Use a message queue (e.g., BullMQ with Redis or RabbitMQ) to handle imports.
    *   The route immediately returns a `202 Accepted` status with a job ID.
    *   A background worker processes the YouTube API and Gemini requests.
    *   The frontend polls a job status endpoint or listens via WebSockets/SSE (Server-Sent Events) to show a real-time progress bar.

### Optimized AI Caching & Cost Reduction
*   **Current Limit**: Summaries and quizzes are generated per video and stored in `video_summaries` and `quizzes` respectively, but there's no cross-user optimization.
*   **Future Scope**:
    *   Create a global `youtube_video_metadata_cache` table. If multiple users import different playlists containing the same popular YouTube video, reuse the description, duration, AI summary, and AI quizzes instead of re-fetching and re-generating them.
    *   This decreases API usage costs and reduces ingestion times.

### Gemini Model Version Management
*   **Current Limit**: Static, hardcoded ordered fallback list with two Gemini 3.x models (`gemini-3.1-flash-lite` primary, `gemini-3.5-flash` fallback).
*   **Future Scope**:
    *   Replace the static array with a dynamic model registry that reads available/active model IDs from a configuration store or environment variables, allowing seamless model upgrades without code redeploys.
    *   Add automated background health checks that ping each model ID on server startup or at set intervals, automatically removing unreachable or deprecated model endpoints from the active rotation, providing self-healing model fallback behavior.

---

## 2. Learning Experience Enhancements

### Transcript-Based AI Learning
*   **Current Limit**: AI summaries, quiz questions, and tutor chat context are generated strictly from the YouTube video's *title* and *description* metadata. This leads to generic AI responses.
*   **Future Scope**: Integrate caption/transcript extraction.
    *   Use the `youtube-transcript-api` to fetch auto-generated or manual video captions.
    *   Index the transcripts with timestamps.
    *   Provide the transcript text to Gemini to generate highly specific summaries, context-aware quizzes, and accurate tutor replies.
    *   Enable users to click on a paragraph in the summary/transcript and jump directly to that timestamp in the video player.

### Flashcards & Spaced Repetition (SRS)
*   **Future Scope**: Add an Anki-style flashcard revision module.
    *   Allow users to generate flashcards from video notes or have the AI auto-generate Q&A cards from the video transcript.
    *   Implement a Spaced Repetition Algorithm (e.g., SuperMemo SM-2) to schedule reviews based on how difficult the user found each card.

---

## 3. Social & Collaborative Features

### Shared Study Groups & Playlists
*   **Future Scope**: Support collaborative courses.
    *   Allow users to make their imported courses public or share them via unique codes.
    *   Implement shared notes boards where multiple students watching the same course can post questions, vote on answers, and pin resources.

### Gamification & Leaderboards
*   **Future Scope**: Expand the streak tracking model.
    *   Introduce XP (experience points) based on videos watched, quizzes passed on the first attempt, and daily learning streaks.
    *   Provide global or group-specific leaderboards to drive engagement.

---

## 4. Mobile & Multi-Device Sync

### Progressive Web App (PWA)
*   **Future Scope**: Configure Vite to bundle the application as a PWA, enabling offline note-taking and bookmarks.
*   **Mobile App**: Transition the React client to a React Native codebase to support native mobile platforms, integrating background audio/video playback.
