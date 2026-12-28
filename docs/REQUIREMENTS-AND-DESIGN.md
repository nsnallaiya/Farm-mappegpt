# NSN FARM MAPPER
## Requirements & Design Specification — Version 1.0

**Status:** Approved specification and v1.0 implementation baseline. **Platform:** iPhone Safari PWA and modern desktop browsers. **Hosting:** GitHub Pages. **Purpose:** Farm boundary surveying, irrigation infrastructure mapping, drone-photo cataloguing and GIS exchange.

## 1. Product vision
NSN Farm Mapper is a dedicated mapping application, separate from NSN Farms ERP. It maintains a map-centred record of farms, boundaries, water sources, pumps, valves, pipelines, irrigation zones and survey photographs. It is local-first so records can be captured without continuous internet access. Cloud synchronisation and external high-precision GNSS are future extensions, not prerequisites for local use.

## 2. Approved architecture
- **Positioning:** iPhone built-in GPS initially; receiver-independent adapter boundary for future RTK GNSS.
- **Drone workflow:** Import individual photographs first; orthomosaic stitching later.
- **Persistence:** Local device database first; optional authenticated cloud sync in a later release.
- **Map layers:** Selectable street and satellite imagery, with farm and infrastructure overlays.
- **Frontend:** React + TypeScript + Vite, responsive iPhone-first PWA.
- **Map engine:** Leaflet in v1.0; map-provider abstraction is a future enhancement.
- **Local database:** Dexie over browser IndexedDB.
- **Spatial calculations:** WGS84 coordinate storage and geodesic distance/area approximations.
- **Deployment:** GitHub Pages through GitHub Actions.

## 3. Functional requirements and delivery status
| ID | Requirement | v1.0 status |
|---|---|---|
| FR-01 | Create and manage farms | Implemented |
| FR-02 | Capture farm boundary using live iPhone GPS | Implemented; foreground only |
| FR-03 | Calculate and display acreage | Implemented; planning estimate |
| FR-04 | Street and satellite map layers | Implemented |
| FR-05 | Map wells, borewells, pumps, valves, tanks, filters and junctions | Implemented |
| FR-06 | Draw and measure pipeline routes | Implemented |
| FR-07 | Import and store individual drone photographs | Implemented; local storage |
| FR-08 | Automatically extract photo GPS EXIF | Deferred |
| FR-09 | Export farm and infrastructure to GeoJSON | Implemented |
| FR-10 | Export map features to Google Earth KML | Implemented |
| FR-11 | Basic GeoJSON point/line import | Implemented |
| FR-12 | Backup and restore local records | Implemented; JSON |
| FR-13 | English/Tamil interface | Implemented for principal labels |
| FR-14 | Local-first persistence | Implemented; basemap tiles need connectivity unless separately cached |
| FR-15 | Authenticated cloud sync and conflict resolution | Deferred; not connected |
| FR-16 | External RTK GNSS/NTRIP | Deferred pending receiver/iOS tests |
| FR-17 | Orthomosaic/GeoTIFF and 3D terrain | Deferred |
| FR-18 | Irrigation network analysis/controller integration | Deferred |

## 4. Application modules
### 4.1 Dashboard
Shows registered farms, mapped acreage, infrastructure count and pipeline count. Provides shortcuts to farm creation, map and GPS, and displays online/offline status and field-use warnings.

### 4.2 Farms and boundaries
Create and select farm records. A GPS survey session records successive points while the app remains in the foreground. Finishing the session saves a polygon and calculates area. At least three points are required. Future improvements: pause/resume, point deletion, manual vertex editing, boundary version history and block subdivisions.

### 4.3 Farm map
Street and satellite basemaps, active farm selection, current location, farm polygon, assets, pipelines and photo points where coordinates exist. Pipeline drawing uses successive map taps. The map is not a legal cadastral survey certification.

### 4.4 Infrastructure
Point records include asset name, type, farm association, WGS84 latitude/longitude and notes. Supported types: open well, borewell, pump, gate valve, solenoid valve, junction, tank, filter and other. Future additions: dimensions, make/model, installation date, maintenance history, valve group and irrigation zone relationships.

### 4.5 Pipelines
A pipeline is a line geometry with name, material, nominal diameter and ordered coordinate vertices. Length is calculated from geodesic segment distances. Future additions: network topology, connected-node validation, flow direction, pressure zones, pipe schedule and valve relationships.

### 4.6 Drone photographs
Individual images can be imported and stored locally with filename and file timestamp. v1.0 does not claim automatic EXIF GPS parsing; images without coordinates remain in the photo library and do not appear as map pins. Future work: EXIF GPS/date extraction, survey albums, map pinning, thumbnail generation, original-file preservation and orthomosaic import.

### 4.7 Reports and GIS
Summary indicators include farm acreage, total pipeline length, asset count and photo count. v1.0 exports GeoJSON and KML and imports basic GeoJSON point/line features. Future formats: KMZ, GPX, GeoPackage and GeoTIFF.

### 4.8 Settings, backup and language
English/Tamil toggle, basemap choice, JSON backup/restore, local-storage disclosure and cloud-sync status. Users must maintain external backups because browser storage can be cleared or evicted.

## 5. Data model
All records use a stable UUID, created/updated timestamps, revision number and local sync status.
- **Farm:** name, notes, boundary polygon, calculated area in acres.
- **Asset:** farm ID, name, asset type, latitude, longitude, notes and photo references.
- **Pipeline:** farm ID, name, material, diameter in millimetres, ordered WGS84 coordinates and notes.
- **DronePhoto:** farm ID, source filename, timestamp, image data URL and optional coordinates.
- **Settings:** language, basemap and cloud preference (cloud service inactive in v1.0).

Coordinates are stored as longitude/latitude pairs for GeoJSON and latitude/longitude for browser geolocation. UTM Zone 43N may suit some Coimbatore-area projected workflows, but the application must retain CRS metadata and must not assume every future farm uses the same UTM zone.

## 6. Non-functional requirements
- iPhone-first responsive layout, safe-area padding and touch-sized controls.
- HTTPS deployment required for reliable geolocation.
- Incremental local persistence; no farm data committed to Git.
- Visible GPS accuracy and field-survey warnings.
- Backup/restore validates format and version.
- TypeScript strict mode and automated geospatial unit tests.
- Graceful handling of denied GPS, unavailable GPS, missing farm selection and malformed imports.
- Never expose backend secrets in a static frontend.

## 7. Privacy, security and cloud design
v1.0 stores data locally in IndexedDB and does not transmit farm data to a cloud service. Backups are ordinary JSON and should be stored securely. A future cloud release requires authenticated accounts, server-side Row Level Security, per-user farm ownership, protected object storage, explicit sync queues, conflict resolution and audit history. A Supabase service-role key must never be embedded in browser code. Encryption at rest and encrypted backup export should be designed and tested before production cloud use.

## 8. iOS and field constraints
- iOS Safari may suspend GPS callbacks when backgrounded or locked. Keep the app open and screen awake during a boundary walk.
- Built-in phone GPS accuracy varies with device, sky visibility, canopy and multipath; it is not RTK or a certified land survey.
- RTK hardware compatibility depends on receiver protocols and iOS browser access. Bluetooth serial support must not be assumed.
- IndexedDB may be cleared by the user or browser/OS storage management. Download backups regularly.
- Map tiles generally require internet unless an offline tile strategy is separately implemented.
- Public OSM tile servers have a usage policy and are not an unlimited production tile service.

## 9. Acceptance criteria
1. A farm can be created, persisted, selected and reopened after refresh.
2. On HTTPS iPhone with location permission, GPS coordinates and accuracy appear.
3. A foreground boundary walk records at least three points and saves a polygon with positive acreage.
4. Street/satellite layers render and farm polygon overlays are visible.
5. An infrastructure asset saved at a GPS fix persists and appears at its coordinate.
6. A pipeline drawn with two or more vertices saves and reports positive length.
7. Imported photographs persist after refresh and associate with the selected farm.
8. GeoJSON and KML downloads contain farm polygons, assets and pipeline features.
9. Valid JSON backup restores records; invalid/unsupported backup files are rejected.
10. English/Tamil switching updates principal navigation and action labels.
11. `npm run typecheck`, `npm run build` and `npm test` pass in CI.
12. Manual iPhone testing confirms touch usability, GPS permission handling, map resize and Home Screen launch.

## 10. Release milestones
1. Foundation: project, PWA, navigation, local database, theme.
2. Surveying: GPS acquisition, boundary recording, area calculation, farm records.
3. Infrastructure: asset catalogue, GPS placement, pipeline geometry and length.
4. Drone workflow: individual photo import and local storage.
5. GIS exchange: GeoJSON/KML and map layers.
6. Backup/cloud foundation: local backup/restore and sync-ready metadata; actual cloud sync deferred.
7. Reports/localization: summary indicators and English/Tamil.
8. Release validation: automated checks, GitHub Pages deployment and iPhone field acceptance.

## 11. Post-v1.0 roadmap
RTK GNSS adapter/NMEA/RTCM/NTRIP; EXIF GPS extraction and survey albums; orthomosaic/GeoTIFF overlays, photogrammetry, contours and 3D terrain; farm block subdivision and boundary revisions; authenticated cloud sync and multi-device conflict resolution; irrigation zone modelling, valve connectivity, pressure/flow calculations and controller integration.

## 12. Field checklist
Enable Location Services; allow Safari location access; open the HTTPS app; select the correct farm; verify GPS accuracy; keep the phone screen awake; walk slowly around the perimeter with clear sky view; review polygon and acreage; save a backup after the survey. For legal boundary demarcation, engage a licensed surveyor and use appropriate survey-grade equipment.
