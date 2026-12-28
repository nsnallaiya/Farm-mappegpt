# NSN Farm Mapper — Version 1.0

A separate, local-first Progressive Web App for farm boundary surveying and irrigation infrastructure mapping. Built with React, TypeScript, Vite, Leaflet and Dexie/IndexedDB.

## Version 1.0 capabilities
- iPhone Safari-friendly responsive PWA shell and Home Screen install metadata.
- English and Tamil interface labels.
- Local IndexedDB persistence for farms, boundaries, infrastructure, pipeline routes and imported photographs.
- Foreground GPS acquisition and live boundary point recording; acreage estimate from WGS84 coordinates.
- Map layers: OpenStreetMap street tiles and Esri World Imagery satellite tiles.
- Infrastructure point mapping for wells, borewells, pumps, gate valves, solenoid valves, junctions, tanks and filters.
- Pipeline line drawing and length estimate.
- Individual drone image import and local storage.
- GeoJSON and KML export; basic GeoJSON point/line import.
- JSON backup and restore.
- GitHub Pages deployment workflow.

## Important v1.0 limitations
- GPS tracking is foreground-only; iOS may suspend it when Safari is backgrounded or the phone locks. Keep the screen awake while surveying and save often.
- GPS accuracy depends on the iPhone, sky view and conditions. This is not an RTK-grade survey instrument. External RTK receiver integration is not enabled.
- Drone images are imported and stored, but EXIF GPS extraction is not implemented. Images without entered coordinates are not placed on the map. Orthomosaic/GeoTIFF display and photogrammetry are future work.
- Cloud sync is not activated. This release does not send farm data to a server. Supabase URL/key placeholders are documented only; no sync/conflict engine is connected.
- KML/GeoJSON are supported. KMZ, GPX, GeoPackage and GeoTIFF are future work.
- Public map tile providers have usage policies and rate limits. Do not use public OpenStreetMap standard tiles as an unrestricted commercial tile service. For production/high-volume use, select a compliant tile provider or self-host tiles.
- Area calculation is a spherical geodesic approximation suitable for planning; verify legal cadastral boundaries with an authorized surveyor.

## Run locally
Requires Node.js 22 or later.

```bash
npm install
npm run dev
```

Open the Vite URL on the iPhone over the same Wi-Fi network, or deploy to HTTPS. Browser geolocation requires a secure context (HTTPS or localhost).

## Build and test
```bash
npm install
npm run typecheck
npm run build
npm test
```

## Deploy to GitHub Pages
1. Create a new repository named **NSN-Farm-Mapper**.
2. Upload the contents of this ZIP to the repository root (not the enclosing folder).
3. Commit to the `main` branch.
4. In repository Settings → Pages → Build and deployment, select **GitHub Actions**.
5. Open Actions and wait for **Build and deploy NSN Farm Mapper** to complete.
6. Open the published Pages URL. In Safari on iPhone choose Share → Add to Home Screen.

The Vite base path is configured for the repository name `NSN-Farm-Mapper`. If you choose a different repository name, change `base` in `vite.config.ts` to `/<your-repository-name>/`.

## Local data and backups
Data is stored in IndexedDB on the current browser/device. Use Settings → Download backup regularly. Restore a backup through Settings. Browser storage can be cleared by the operating system or user; do not treat the browser as the only copy of important survey data.

## Architecture
See `docs/REQUIREMENTS-AND-DESIGN.md` for the requirements, module design, data model, acceptance criteria, release boundaries and field-testing checklist.

## Security
Do not commit farm data, backups, credentials or private photographs. Never put a Supabase service-role key in a browser app. Cloud sync requires a separate authenticated backend, Row Level Security and explicit conflict handling before implementation.

## Build verification note

The package includes CI checks for TypeScript, Vitest and Vite production build. Those checks must pass in GitHub Actions after dependencies are installed. In the preparation environment, npm registry DNS was unavailable, so dependency installation and a local production build could not be completed here. Do not treat the release as field-validated until the GitHub Actions run and iPhone field checks pass.
