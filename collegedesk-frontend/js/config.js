// Backend address.
//  - Local dev:             'http://localhost:8080'
//  - Vercel + rewrite:      ''  (empty: calls /api/... on the same origin, see vercel.json)
//  - Vercel without rewrite: 'https://your-backend.onrender.com' (backend needs SameSite=None cookies)
window.APP_CONFIG = { API_BASE: 'http://localhost:8080', SHOW_DEMO_HINTS: true };   // set SHOW_DEMO_HINTS to false on a public site
