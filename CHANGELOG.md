# Changelog

## 1.0.0 — Initial approved build
- Implemented local-first PWA foundation, farm records, GPS boundary capture, map layers, infrastructure and pipeline mapping, drone photo import, GIS exports and backup/restore.
- Added English/Tamil interface labels and GitHub Pages workflow.
- Deferred external RTK hardware, cloud sync and orthomosaic processing pending device/backend validation. JPEG EXIF extraction was added in the 1.0.1 audit update.

## 1.0.1 — Audit update
- Enabled TypeScript unused-local and unused-parameter checks.
- Fixed source audit to scan `*.ts` and `*.tsx` instead of the incorrect `.ts` suffix pattern.
- Added GPS survey filtering, pause/resume, undo and best-effort screen wake lock.
- Added JPEG EXIF GPS/date extraction before image compression.
- Added WGS84 GeoJSON validation and polygon import.
- Made backup restore a validated transactional snapshot replacement.
- Added area conversion helpers for cents and hectares.
