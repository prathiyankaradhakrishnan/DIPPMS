# Forge — full project

Two folders, run together:

```
forge-project/
├── forge-ui/         React frontend (Vite)
└── forge-backend/    Django REST API backend
```

## Run both (two terminals)

**Terminal 1 — backend**
```powershell
cd forge-backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations api
python manage.py migrate
python manage.py seed_assets
python manage.py runserver
```
Runs at http://localhost:8000

**Terminal 2 — frontend**
```powershell
cd forge-ui
npm install
npm run dev
```
Runs at http://localhost:5173

## Then

Open http://localhost:5173, log in with `admin` / `admin123`, and go to
Portfolio — it's pulling live data from the Django API.

See `forge-ui/README.md` and `forge-backend/README.md` for details on
each half individually.

## Forge Assistant (AI dock)

The floating assistant in the bottom-right corner answers portfolio
questions using your live asset data. Out of the box it works with a
handful of quick built-in answers. To enable full AI-generated answers,
set an Anthropic API key on the backend before starting it:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."     # PowerShell
python manage.py runserver
```
```bash
export ANTHROPIC_API_KEY=sk-ant-...       # macOS/Linux
python manage.py runserver
```

Without it, the dock still works — it just falls back to the built-in
quick answers instead of calling the model.

## Deploying

- **Frontend**: `npm run build` in `forge-ui` produces a static `dist/`
  folder — deploy it to Vercel, Netlify, or any static host. Set
  `VITE_API_BASE` (see `forge-ui/.env.example`) to your deployed
  backend's URL before building.
- **Backend**: `forge-backend/Procfile` is ready for Railway, Render, or
  Heroku-style hosts (`gunicorn` is already in `requirements.txt`). Set
  `SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS`
  as environment variables on the host — see the comments in
  `forge-backend/backend/settings.py` for the exact variable names.
