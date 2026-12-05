# KithFind — University Lost & Found Portal

A responsive, PWA-ready React + TypeScript + Tailwind CSS application designed for university students, faculty, and staff to report, discover, claim, and recover campus belongings.

## Features Included
- **Dual Workspace Authentication**:
  - **Live Clean Account**: Sign in or register with any university email to launch a fresh workspace starting at **0 reported items**.
  - **QA Testing Sandbox (`KITH-TEST-01`)**: Log in with `KITH-TEST-01` (or `demo.tester@university.edu`) to load 32 pre-populated campus items with photographs, AI similarity matches, ownership claims, messages, and admin analytics.
- **Complete Navigation & PWA Support**: Desktop sidebar + 5-tab mobile bottom bar, `Cmd/Ctrl + K` quick command palette, web app manifest, and service worker.
- **4-Step Guided Reporting Wizard**: Simulated AI Vision category/tag detection, duplicate listing warnings, and reference ID generation.
- **Verification & Handover**: Privacy-conscious ownership claims, approve/reject workflows, QR Handover Pass modal, and safe-zone campus chat suggestions.

## Run Locally
```bash
npm install
npm run dev
```

## Deploy to Vercel
1. Extract this archive and push the folder to a GitHub/GitLab/Bitbucket repository (or run `npx vercel` directly inside the folder).
2. Vercel automatically detects **Vite** (`npm run build` -> `dist` output) and applies `vercel.json` SPA rewrites and PWA service-worker headers.
