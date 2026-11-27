# ITCertPrep CCDV-F December 2026 revision — v1.2

## Content
- Preserve and merge the original 1,246-question bank with the December 7, 2026 blueprint additions.
- Remove 27 exact duplicate records; add 164 December-aligned records; final collection 1,383 questions.
- Mark all 1,219 retained legacy records `legacy-provisional` and exclude them from timed mock sampling.
- Approve 140 structurally/source/blueprint-screened exam items for mock use, with twice each domain quota for two non-overlapping 70-item forms.
- Add 24 lesson objects (overview, key points, worked example and official source references) mapped to the 24 December objectives.
- Add full collection build/merge inputs to `docs/source/` and `docs/generated/` so regeneration does not depend on temporary container paths.

## App
- Add category-owned mock exam profiles, dynamic Mock Exams list and editable settings for question count, duration and sampling strategy.
- Seed CCDV-F with a 70-question / 120-minute / domain-weighted profile; seed other collections with editable defaults.
- Add countdown timer with auto-submit, profile-specific attempt metadata and retry support.
- Exclude and label provisional legacy items in mock exams while retaining them for supplementary practice.
- Add the missing section lesson route and render lesson content, worked examples and official links.
- Persist question difficulty, source references, mock eligibility and review status; preserve full historical question snapshots.
- Upgrade SQLite schema to v6 with migrations through v3→v4→v5→v6.

## CI / dependencies
- Pin `react-native-reanimated` 4.5.1 and `react-native-worklets` 0.10.1 for the project’s Expo SDK 57 / React Native 0.86.3 line.
- Keep strict npm peer-dependency resolution; do not suppress ERESOLVE with force/legacy-peer-deps.
- Add `npx expo install --check` to CI; retain Expo Doctor, typecheck, lint, tests, collection checks, SQLite tests and Android release build.

## Verification boundary
- Python collection validator: passed.
- TypeScript importer validation against the final JSON: passed.
- Runtime mock sampling: passed (two 70-item forms, exact domain quotas, no overlap).
- SQLite v6 schema/migration and snapshot smoke tests: passed.
- TypeScript/TSX transpile syntax scan: passed (26 files, no syntax diagnostics).
- Static app route checks: passed.
- Full semantic typecheck, Jest, Expo Doctor/npm install, and Android release build were not run locally because npm registry access was unavailable. GitHub CI is the required final online verification.
