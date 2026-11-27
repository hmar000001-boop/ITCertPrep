# ITCertPrep

An offline-first Expo Router study app for certification preparation. Bundled JSON is the editable content source; SQLite stores category metadata, blueprint details, ordered domains and skill objectives, lessons, questions, official source references, question progress and immutable quiz-session snapshots.

## Start

Use Node.js 22.13.1 and the Expo-compatible dependencies declared in `package.json`:

```bash
npm install --package-lock-only --ignore-scripts --no-audit --no-fund
npm ci --no-audit --no-fund
npm run doctor
npm run typecheck
npm run lint
npm test -- --ci --watchAll=false
npx expo start
```

The delivered source archive does not include `package-lock.json`: the build environment used for this revision had no access to the npm registry, so a complete lockfile could not be resolved there. GitHub Actions creates a lockfile when one is absent, installs with `npm ci`, and uploads the resolved `package-lock.json` as the `itcertprep-package-lock` artifact. Commit that artifact to the repository after the first successful CI run; subsequent CI runs then use the committed lockfile.

## Content model

Category content supports schema versions 1 and 2. Version 2 adds blueprint metadata, ordered weighted domains, ordered skill objectives, lessons, source catalogues, question purpose, exact response counts and option-level rationales. The Claude Certified Developer: Foundations collection targets exam guide v1.1, effective **December 7, 2026**.

Rebuild and validate it after editing the authored source definitions:

```bash
python scripts/build_claude_foundations_collection.py
python scripts/validate_collection.py src/content/claude-certified-developer-foundations.json
```

The current collection includes eight domains, all 24 official skill objectives, an instructional lesson and worked example per objective, 140 exam-practice questions and 24 knowledge checks (164 total). The practice pool contains exactly twice each domain's 70-item sample quota. The mock selector prefers the least-seen items, so two consecutive mocks can be non-overlapping when starting with an unused pool.

The 70-item, 120-minute mock applies the published domain percentages as an approximate sampling distribution across all delivered practice items. The guide defines weights as approximate percentages of scored items, but does not identify the 10 unscored items or their domain distribution. The app therefore does not label individual questions as scored or unscored and displays a raw practice percentage, not an official scaled score.

The `beginner`, `intermediate` and `advanced` labels are editorial study labels. The official guide does not specify an item-level difficulty taxonomy or a required distribution.

## Importing the revised category

Open **Settings → Import category JSON** and select `Claude-Certified-Developer-Foundations-v1.1.json`. The importer validates the blueprint version, all eight domain IDs and weights, all 24 ordered skill objectives, approved official HTTPS source hosts, source metadata integrity, answer IDs, exact multiple-response counts, option-level rationales, duplicate prompts and answer-position balance before writing to SQLite.

The revised collection preserves the existing category ID but uses new question IDs. Existing per-question progress and bookmarks are therefore preserved only for exact IDs that still exist; old progress for removed/renamed questions is removed. Historical quiz sessions are stored with question snapshots so their reviews remain readable after the category is replaced.

## Study and exam modes

Navigation follows the official exam hierarchy: certification → domain → skill objective → lesson. Each objective has an overview, key points, worked example, official references, one knowledge check and exam-practice items. Single-choice and multiple-response options are explicitly labelled A–D. Every exam-practice item states the required selection count; the app enforces the count for multiple-response items. A mock question's prior use is counted, and the selector prefers items least seen in previous completed mock sessions.

Practice mode reveals feedback after an answer. Timed mock mode defers feedback until submission, allows navigation and answer revision, and uses blueprint-weighted domain quotas. The mock is a study simulation, not a replica of proprietary item selection or scaled scoring.

## Data preservation

Every completed session stores the question, displayed options, correct answer, explanation, option rationales, source references and display order. Updating the question bank does not rewrite previous session reviews. Mock-exam attempt progress and the session record are committed in one database transaction.

## CI

GitHub Actions performs Expo Doctor validation, TypeScript typechecking, linting, Jest tests, Python collection validation, a clean Android prebuild and a release APK build. The APK is uploaded as an artifact. The generated dependency lockfile is also uploaded so it can be committed to the repository. The `latest-apk` prerelease is published only from pushes to `main`; pull requests receive no repository write permission.
