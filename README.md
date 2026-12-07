# SIKE

Interactive sneaker hero for the SIKE running line.

## Layout

- `sike-react/` – the app (Vite + React 19 + TypeScript + Tailwind CSS v4)
- `shoes/` – source shoe images kept for reference (original uploads and transparent cutouts).
  The app serves its own copies from `sike-react/public/shoes/cut/`.

## Run

```bash
cd sike-react
npm install
npm run dev
```

Then open the printed local URL (defaults to http://127.0.0.1:5173).
