# Forge UI

A React + Vite frontend with a red/ember theme, dark & light mode, 3D tilt
feature cards, a routed navbar (Home, About, FAQ, Terms, Privacy, Contact),
and a demo login that gates a Dashboard page.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Demo login

- Username: `admin`
- Password: `admin123`

This is hardcoded in `src/context/AuthContext.jsx` for prototyping only.
**Do not ship this to production** — anyone can read the password out of
the compiled JS bundle. When you connect your Django backend, replace the
`login()` function with a real API call, e.g.:

```js
const res = await fetch('http://localhost:8000/api/login/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});
const data = await res.json();
// store data.access (JWT) instead of a hardcoded check
```

## Structure

```
src/
├── context/
│   ├── AuthContext.jsx      auth state + demo login
│   └── ThemeContext.jsx     dark/light mode toggle
├── components/
│   ├── Navbar.jsx / .css    top nav, links to every page
│   ├── Footer.jsx / .css
│   ├── FeatureCard.jsx/.css 3D tilt card with mouse-tracked glow
│   └── ProtectedRoute.jsx   redirects to /login if not authenticated
├── pages/
│   ├── Home.jsx
│   ├── About.jsx
│   ├── FAQ.jsx
│   ├── Terms.jsx            placeholder legal copy — replace before launch
│   ├── Privacy.jsx          placeholder legal copy — replace before launch
│   ├── Contact.jsx
│   ├── Login.jsx
│   └── Dashboard.jsx        protected
├── styles/theme.css         CSS variables for red palette + dark/light mode
├── App.jsx                  routes
└── main.jsx                 entry point
```

## Theme

Colors and fonts live as CSS variables in `src/styles/theme.css`, switched
via `data-theme="dark" | "light"` on `<html>`. To change the accent red,
edit `--accent` / `--accent-strong` in both the `:root` and `[data-theme='dark']`
blocks.
