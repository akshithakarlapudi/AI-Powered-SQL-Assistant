# SQL Assistant frontend

## Local development

Copy `.env.example` to `.env` if you want to configure the API URL. For local
development, the app defaults to `http://127.0.0.1:8000/api/ask`.

Run the frontend from this directory:

```powershell
npm ci
npm run dev
```

## GitHub Pages deployment

The GitHub Actions workflow builds `frontend/` and publishes `frontend/dist`.
In the repository settings, set **Pages → Build and deployment → Source** to
**GitHub Actions**.

Deployments need a public HTTPS backend. Add a repository Actions variable named
`VITE_API_URL` with the full endpoint URL, for example
`https://your-backend.example.com/api/ask`. This value is embedded into the
frontend at build time; it is not a secret.

Set these environment variables on the backend host:

- `GROQ_API_KEY`: your Groq API key
- `FRONTEND_ORIGINS`: `http://localhost:5173,https://akshithakarlapudi.github.io`

GitHub Pages only hosts static frontend files. It cannot run the FastAPI
backend, and a browser visiting the deployed site cannot reach a backend at
`127.0.0.1` on your development computer.
