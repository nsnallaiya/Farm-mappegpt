NSN Farm Mapper App.tsx TypeScript fix

Replace the existing src/App.tsx in your GitHub repository with the supplied src/App.tsx.

Fixes:
1. Replaces assetKind.replaceAll('-', ' ') with assetKind.replace(/-/g, ' '), compatible with the project's ES2020 TypeScript target.
2. Adds LocateFixed to the lucide-react imports because the dashboard uses <LocateFixed />.

No other source files are changed in this patch.
