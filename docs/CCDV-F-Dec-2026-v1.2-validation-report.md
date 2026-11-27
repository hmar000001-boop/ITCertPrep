# CCDV-F Foundations collection and app validation — v1.2

**Target blueprint:** Claude Certified Developer – Foundations, guide v1.1, effective 2026-12-07. This delivery targets the December 7, 2026 edition only; it does not attempt backward compatibility with the November blueprint.

## Collection inventory

| Measure | Result |
|---|---:|
| Total records | **1,383** |
| Exam-practice | 457 |
| Knowledge checks | 926 |
| December blueprint-screened / mock-eligible exam items | **140** |
| Retained legacy-provisional items | 1,219 |
| Official-source catalogue | 53 |
| Official domains | 8 |
| Official skill objectives | 24 |
| Objective lessons with overview, key points and worked example | 24 |

The merge began with the original 1,246-question bank, removed 26 exact duplicate knowledge-check records and one exact duplicate exam-practice record, and added 164 December-structured records (140 exam-practice + 24 knowledge checks). Arithmetic: 1,246 − 27 + 164 = **1,383**.

The legacy items remain useful as supplementary practice but are not presented as individually revalidated. They are explicitly marked `legacy-provisional` and excluded from mock-exam selection: 317 legacy exam-practice questions and 902 legacy knowledge checks. The new 164-item December addition set is marked `december-blueprint-structured-review`; 140 of those items are mock eligible and 24 are objective knowledge checks.

## Domain inventory

| Official domain | Weight | Total questions | Exam practice | Knowledge checks | Mock eligible |
|---|---:|---:|---:|---:|---:|
| Agents and Workflows | 17% | 202 | 71 | 131 | 24 |
| Applications and Integration | 20% | 407 | 133 | 274 | 28 |
| Claude Code | 8% | 56 | 22 | 34 | 12 |
| Eval, Testing, and Debugging | 10% | 54 | 22 | 32 | 14 |
| Model Selection and Optimization | 12% | 215 | 70 | 145 | 16 |
| Prompt and Context Engineering | 15% | 159 | 55 | 104 | 20 |
| Security and Safety | 8% | 132 | 37 | 95 | 12 |
| Tools and MCP | 10% | 158 | 47 | 111 | 14 |
| **Total** | **100%** | **1,383** | **457** | **926** | **140** |

## December exam blueprint

- 70 delivered items; 60 scored and 10 unscored.
- 120 minutes.
- Scenario-based multiple-choice; every exam item states the required number of responses.
- Eight domains and 24 official objectives in guide order.
- Published domain weights apply approximately to the **60 scored items**. The guide does not identify which delivered items are unscored or publish a separate distribution for the ten unscored items.
- The app therefore presents the 70-item assessment as a blueprint-weighted practice simulation, does not identify any item as scored/unscored, and reports a raw percentage rather than claiming to reproduce the official scaled score.

### Mock domain quotas for a 70-item practice form

| Domain | Weight | Quota |
|---|---:|---:|
| Agents and Workflows | 17% | 12 |
| Applications and Integration | 20% | 14 |
| Claude Code | 8% | 6 |
| Eval, Testing, and Debugging | 10% | 7 |
| Model Selection and Optimization | 12% | 8 |
| Prompt and Context Engineering | 15% | 10 |
| Security and Safety | 8% | 6 |
| Tools and MCP | 10% | 7 |
| **Total** | **100%** | **70** |

The 140-item mock pool has exactly twice each domain quota, allowing two consecutive full-size mock forms without repeating an item when the pool begins unused. The selector prefers questions with the lowest previous mock exposure.

## App changes

- Configurable, category-owned mock-exam profiles stored in SQLite. Each profile carries question count, duration, selection strategy, name and blueprint version.
- Collection root exposes a dynamic **Mock Exams** list and **Configure exam settings** screen. Multiple profiles may coexist (e.g. short quiz, standard mock, full exam); question count cannot exceed the collection's eligible pool.
- CCDV-F seeds a 70-question / 120-minute / domain-weighted profile. Other collections seed an editable balanced default (30 questions / 45 minutes) unless they define their own values.
- Mock timer counts down from an absolute deadline and auto-submits at expiry. The candidate can navigate between questions and revise selections until submission.
- Legacy-provisional items remain visible for supplementary practice but are visibly labelled and excluded from timed mocks.
- Added the missing objective lesson route. Topic → skill objective navigation now opens the lesson, key points, worked example and official references.
- Corrected difficulty persistence, source-reference storage, multiple-response selection enforcement, profile-specific retry metadata, result snapshots and historical result rendering.
- Schema v6 migrations add review status; previous session results store immutable question snapshots and display order.
- Full-bank build is reproducible from repository files: the curated builder emits to `docs/generated/`, then the merge script combines it with `docs/source/` and writes the bundled JSON. The scripts no longer depend on temporary `/mnt/data` paths or overwrite the final bundle with the smaller intermediate set.

## Dependency and CI correction

The reported npm ERESOLVE was caused by resolving Reanimated 4.8.0, which declared React Native 0.87–0.89 peers, into a project pinned to React Native 0.86.3 (Expo SDK 57). The log also showed Worklets 0.14.0 outside the optional peer range declared by `expo-modules-core@57.0.26`.

This revision pins `react-native-reanimated` to **4.5.1** and `react-native-worklets` to **0.10.1**, the SDK-aligned pair. It retains strict npm peer dependency resolution; it does not use `--force` or `--legacy-peer-deps`. CI now runs `npm install --package-lock-only ... --strict-peer-deps` when a lockfile is absent, `npm ci --strict-peer-deps`, Expo Doctor and `npx expo install --check`.

A complete npm lockfile could not be generated locally because this environment could not access the npm registry. The first online CI run must confirm resolver success and upload the generated `package-lock.json` for committing. Thus, the dependency conflict has been addressed in package constraints and CI configuration, but a green GitHub run is **not claimed**.

## Verification performed in this environment

| Check | Result |
|---|---|
| Full collection validator | PASS — 1,383 records, all 8 domains, 24 objectives, source/answer/selection checks, no exact duplicate prompts |
| Domain quota calculation | PASS — 12/14/6/7/8/10/6/7 = 70 |
| Two-form mock pool capacity | PASS — 140 eligible records; exactly twice each quota |
| SQLite fresh schema and migrations v3→v4→v5→v6 | PASS |
| Historical snapshot immutability smoke test | PASS |
| Runtime importer validator (actual TypeScript validator against final JSON) | PASS — zero issues |
| Runtime mock selector on actual bank | PASS — 2 × 70 items, zero overlap, exact domain quotas |
| TypeScript/TSX syntax transpilation | PASS — 26 files, zero syntax diagnostics |
| App route-link static check | PASS — route files exist for all literal navigation destinations |
| Package JSON parse | PASS |
| GitHub Actions YAML parse | PASS |
| Full TypeScript semantic typecheck | NOT RUN — Expo and Jest dependencies are not installed locally |
| Jest suite | NOT RUN — npm dependencies unavailable locally |
| Expo Doctor / `expo install --check` | NOT RUN locally — requires resolved npm dependencies |
| Android prebuild and release APK | NOT RUN locally — requires installed dependencies and Android build toolchain |

## Important content-quality limitation

The 140-item mock pool has been checked against the December domain/objective structure, source catalogue, answer references, item format, rationale presence, duplicate checks and answer-position balance. This is a structured validation gate; it is not a claim of independent exam-author psychometric validation. The 1,219 legacy records are intentionally labelled provisional, and should receive question-by-question answer-key, rationale and technical-currentness review before being promoted into the mock pool.
