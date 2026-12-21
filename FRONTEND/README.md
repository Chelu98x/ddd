# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
# FloodConnect

FloodConnect is an offline-first flood disaster response platform built with React, Vite, Tailwind CSS, Express, MongoDB, Socket.IO, Leaflet, Dexie, and a PWA service worker.

## Installation

```powershell
cd C:\Users\Chelson\Desktop\ddd
npm install
```

Create `backend/.env` from `backend/.env.example`, then start MongoDB or provide a MongoDB Atlas connection string.

## Run separately

```powershell
npm run dev:backend
npm run dev:frontend
```

Open `http://localhost:5173`. The backend API is available at `http://localhost:3000`.

## Run together

```powershell
npm run dev
```

## Build and test

```powershell
npm run build
npm --workspace backend test
```

## Offline behavior

- Reports and SOS requests are stored in Dexie IndexedDB while offline.
- Pending submissions synchronize automatically when connectivity returns.
- Unsynchronized SOS and report records are never presented as delivered.
- Messenger messages remain readable locally and queue for acknowledgement.
- Physical device-to-device transport (Bluetooth/Wi-Fi Direct/mesh) requires native or platform-specific integration and is not falsely represented as internet delivery.
