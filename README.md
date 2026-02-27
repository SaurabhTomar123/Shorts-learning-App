# Learning Shorts Full Stack App

This is a full stack learning shorts app.

Backend handles:
- user auth
- video feed data
- likes
- bookmarks
- comments
- video upload to Supabase Storage

Frontend is a minimal and simple UI built for fast learning flow.

## Tech Stack

- Node.js
- Express
- PostgreSQL
- JWT
- Supabase Storage
- React
- Vite
- Redux ToolKit

## Project Structure

```text
src/
  app.js
  index.js
  config/
    db.js
    supabase.js
  routes/
    authRoutes.js
    videoRoutes.js
  controllers/
    authController.js
    videoController.js
  services/
    authService.js
    videoService.js
    storageService.js
  middlewares/
    authMiddleware.js
    errorMiddleware.js
  utils/
    jwt.js
  models/
    schema.sql
```

## Architecture in Simple Terms

- Routes define API endpoints.
- Controllers read request data and send response data.
- Services run business logic and database queries.
- Middleware handles common work like auth and error handling.
- Config files create reusable clients like Postgres and Supabase.

This keeps the code organized and easier to maintain.

## Setup

1. Open terminal in the backend folder:

```bash
cd shorts-backend
```

2. Install packages:

```bash
npm install
```

3. Create env file:

```bash
copy .env.example .env
```

4. Update `.env` values:

```env
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your_long_secret
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_STORAGE_BUCKET=learning-videos
MAX_VIDEO_UPLOAD_MB=100
```

5. Create database tables:
- Open your Postgres SQL editor
- Run `src/models/schema.sql`

6. Start server:

```bash
npm run dev
```

You should see logs that database is connected and server is running on port 5000.

## Run Backend and Frontend Together

Use two terminals.

Terminal 1 for backend:

```bash
cd shorts-backend
npm install
npm run dev
```

Terminal 2 for frontend:

```bash
cd shorts-frontend
npm install
copy .env.example .env
npm run dev
```

Frontend URL:

`http://localhost:5173`

Backend URL:

`http://localhost:5000`

If both servers are running, open `http://localhost:5173` in your browser.

## API Overview

Base URL:

`http://localhost:5000`

Health:
- GET `/health`

Auth:
- POST `/auth/register`
- POST `/auth/login`
- GET `/auth/me` (auth required)

Videos:
- GET `/videos`
- GET `/videos/:id`
- POST `/videos` (auth required)
- POST `/videos/upload` (auth required, form-data)
- POST `/videos/:id/like` (auth required)
- POST `/videos/:id/bookmark` (auth required)
- POST `/videos/:id/comment` (auth required)
- GET `/videos/:id/comments`
- GET `/videos/me/likes` (auth required)
- GET `/videos/me/bookmarks` (auth required)

## Upload Video to Supabase

Use `POST /videos/upload` with:
- `Authorization: Bearer <token>`
- `form-data` fields:
  - `title` (text, required)
  - `description` (text, optional)
  - `category` (text, optional)
  - `video` (file, required)

Backend uploads the file to Supabase bucket and saves the video record in Postgres.

## Notes

- Keep `.env` private.
- Never use service role key on frontend.
- Frontend should use `video_url` from API response for playback.
