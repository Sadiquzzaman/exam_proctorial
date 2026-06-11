# Online Examination Proctoring Demo

Browser-based demo for creating exams, joining sessions, and flagging suspicious activity with face, gaze, object, and behavior monitoring.

## Stack

- Frontend: Next.js, React, TypeScript, TailwindCSS, Zustand
- Backend: NestJS, Socket.IO
- Detection: MediaPipe FaceMesh, face-api.js, TensorFlow.js COCO-SSD

## Prerequisites

- Node.js 20+
- Webcam and microphone for the student exam flow
- Modern Chromium-based browser recommended

## Setup

1. Copy environment variables:

```bash
cp .env.example .env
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

## Notes

- No authentication or database is required for the demo.
- Exam data and sessions are stored in backend memory only.
- Detection models are loaded from public CDNs on first use.
