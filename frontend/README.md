# OBSIDIAN Frontend

React + Tailwind CSS frontend for the ATM V3 backend.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173.

The API URL defaults to `http://127.0.0.1:8000`.
To change it, copy `.env.example` to `.env` and edit `VITE_API_URL`.

Start the backend first from the `ATM` folder:

```bash
python -m uvicorn main:app --reload
```

## Build

```bash
npm run build
```
