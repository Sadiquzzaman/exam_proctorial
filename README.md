# Online Examination Proctoring Demo

Browser-based demo for creating exams, joining sessions, and flagging suspicious activity with face, gaze, object, and behavior monitoring.

## Stack

- Frontend: Next.js, React, TypeScript, TailwindCSS, Zustand
- Backend: NestJS, Socket.IO
- Detection: MediaPipe FaceMesh, face-api.js, TensorFlow.js COCO-SSD

## Prerequisites

- **Docker (recommended):** Docker Engine 24+ and Docker Compose v2
- **Local dev:** Node.js 20+
- Webcam and microphone for the student exam flow
- Modern Chromium-based browser recommended

## Quick start with Docker

The fastest way to run the full stack:

```bash
git clone git@github.com:Sadiquzzaman/exam_proctorial.git
cd exam_proctorial
docker compose up --build
```

Or with Make:

```bash
make up
```

Open **http://localhost:3000**.

| Service  | URL                         |
| -------- | --------------------------- |
| Frontend | http://localhost:3000       |
| Backend  | http://localhost:10000    |
| Health   | http://localhost:10000/api/health |

Stop containers:

```bash
docker compose down
# or
make down
```

### Docker environment (optional)

Defaults work for local Docker. To customize ports or URLs:

```bash
cp .env.docker.example .env
docker compose up --build
```

| Variable                 | Default                      | Purpose                                      |
| ------------------------ | ---------------------------- | -------------------------------------------- |
| `CLIENT_ORIGIN`          | `http://localhost:3000`      | CORS / Socket.IO allowed browser origin      |
| `FRONTEND_PORT`          | `3000`                       | Host port for the Next.js app                |
| `BACKEND_PORT`           | `10000`                      | Host port for the NestJS API & Socket.IO     |
| `NEXT_PUBLIC_SOCKET_URL` | `http://localhost:10000`     | Socket.IO URL used by the browser            |

> **Note:** `NEXT_PUBLIC_SOCKET_URL` is baked into the frontend image at build time. Change it in `.env` before `docker compose up --build` if you expose the backend on a different host port.

### Docker development mode (hot reload)

For contributors who want live reload inside containers:

```bash
make dev
# or
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

## Local development (without Docker)

1. Copy environment variables:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env.local
```

2. Install and start the backend:

```bash
cd backend
npm install
npm run start:dev
```

3. Install and start the frontend:

```bash
cd frontend
npm install
npm run dev
```

4. Open `http://localhost:3000`.

The frontend rewrites `/api` to the backend during development. Socket.IO connects directly to `http://localhost:10000`.

## Demo flow

1. Create an exam from the home page.
2. Share the generated `/join/<exam-id>` link with a student.
3. Open `/monitor/<exam-id>` to watch live flags.
4. The student enters a name, enables webcam access, and starts the fullscreen exam.
5. Suspicious activity updates the flag counter, activity log, and risk level in real time.
6. Submitting the exam opens a risk summary modal.

## Project structure

```
├── backend/          # NestJS API + Socket.IO gateway
├── frontend/         # Next.js proctoring UI
├── docker-compose.yml
├── docker-compose.dev.yml
└── Makefile          # shortcuts: up, down, dev, logs
```

## Notes

- No authentication or database is required for the demo.
- Exam data and sessions are stored in backend memory only.
- Detection models are loaded from public CDNs on first use.
- Webcam, microphone, and fullscreen APIs require a real browser on the host machine (not inside the container).
