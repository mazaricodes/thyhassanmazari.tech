- [ ] Diagnose root cause of blank white page on GitHub Pages for Vite build
- [ ] Update Vite base path for GitHub Pages subdirectory deployment (set `base` in vite.config.ts)
- [ ] Update `index.html` script/link paths to respect Vite base (remove absolute `/src/main.tsx`)

- [ ] (If needed) Add `HashRouter`/routing fix (only if react-router is present)

- [x] Add `.nojekyll` to public/ (force static hosting)

- [x] Run local `npm run build` and verify `dist/` outputs expected asset URLs

- [ ] Ensure GitHub Pages action uploads correct artifact (`dist`)
- [ ] Push changes to a new branch `blackboxai/*`
