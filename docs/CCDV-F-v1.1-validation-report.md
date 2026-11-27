# CCDV-F collection and application revision report

**Target blueprint:** Claude Certified Developer – Foundations (CCDV-F), Exam Guide v1.1, effective **2026-12-07**  
**Official guide:** <https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf>  
**Collection content version:** 5  
**Schema version:** 2  
**Verification date:** 2026-11-27

## Scope and blueprint lock

This release targets the December 7, 2026 revision only. It does not claim conformity to the November guide. The collection records the guide version, effective date, exam code, item counts, duration, scored/unscored distinction, scoring information, published weight basis and the limitations of a practice simulation.

The v1.1 blueprint describes 70 delivered items: 60 scored and 10 unscored, in 120 minutes. The guide does not identify which individual items are unscored. Its domain percentages are approximate proportions of the 60 scored items. Accordingly, the app does not label any individual item as scored/unscored and does not claim that its practice sampling reproduces the proprietary exam form. The 70-item mock is a study simulation that applies the published percentages approximately across its 70 practice items. Its result is a raw practice percentage, not the official 100–1000 scaled score; it must not be interpreted as a pass prediction.

The guide does not publish a required item-level difficulty taxonomy. `beginner`, `intermediate` and `advanced` are editorial study labels, not official exam difficulty classifications.

## Official domain coverage

| Order | Official domain | Weight | Exam-practice items | Skill objectives |
|---:|---|---:|---:|---:|
| 1 | Agents and Workflows | 17% | 24 | 3 |
| 2 | Applications and Integration | 20% | 28 | 4 |
| 3 | Claude Code | 8% | 12 | 2 |
| 4 | Eval, Testing, and Debugging | 10% | 14 | 2 |
| 5 | Model Selection and Optimization | 12% | 16 | 3 |
| 6 | Prompt and Context Engineering | 15% | 20 | 4 |
| 7 | Security and Safety | 8% | 12 | 3 |
| 8 | Tools and MCP | 10% | 14 | 3 |
| **Total** | **8 domains** | **100%** | **140** | **24** |

All 24 objective IDs and titles are encoded in blueprint order and checked by both the Python collection validator and the app's strict importer. Every objective has an instructional lesson, key points, worked example, official references, one knowledge check and dedicated exam-practice items.

## Collection contents

| Measure | Result |
|---|---:|
| Domains | 8 |
| Official skill objectives | 24 |
| Total question records | 164 |
| Scenario-based exam-practice items | 140 |
| Exam single-choice | 111 |
| Exam multiple-response | 29 |
| Objective-level knowledge checks | 24 |
| Official source-catalogue entries | 36 |
| Questions with guide and technical documentation references | 164 |
| Exact duplicate prompts | 0 |
| Exam-practice near-duplicate prompt flags | 0 |

Each exam item states the required response count in its stem (`Select 1 response.` or `Select 2 responses.`). Multiple-response correctness is evaluated as an exact set: omissions and extra selections are incorrect. The collection supplies a rationale for every option, including distractors. Correct answer positions are balanced rather than concentrated in a single label.

The bank contains twice the domain quota needed for one 70-item sample in every domain, allowing the selector to prefer unseen items for a second mock attempt. The selector enforces the domain quotas and excludes knowledge checks.

## Source policy

The source catalogue contains 36 references, restricted to HTTPS pages on the official Anthropic documentation domains, the official exam-guide host, and the official Model Context Protocol documentation/release sources. Every question cites the December exam guide and at least one technical source; each objective lesson cites its supporting official references. The source records include document title, URL, version/scope and verification date.

MCP material is checked against the 2026-07-28 specification rather than carrying forward the old 2025-06-18 pin from the previous collection. Current Claude API, Agent SDK, Managed Agents, Claude Code, security, evaluation, model, prompt/context and tool documentation are used where relevant. The official exam guide is used for scope and format; technical claims cite their technical documentation as well.

The app links source references from lessons, practice feedback and historical results. The collection remains JSON-importable and retains source metadata in SQLite.

## App changes

- Fixed the importer mapping that previously wrote `category.contentVersion` into the question `difficulty` column. The importer now stores each question's actual editorial difficulty.
- Added schema v4 metadata for blueprint version/effective date, ordered weighted domains, ordered skill objectives, lesson content, official source references, question purpose, exact selection count and option rationales.
- Added strict validation for the CCDV-F December guide URL/version/date, exact official domains/objective IDs and order, domain weights, required response-count wording, answer IDs/counts, source catalogue integrity, per-option rationales, duplicate prompts and answer-position balance.
- Added objective-first navigation: certification → domain → skill objective → lesson, knowledge check and exam-practice questions.
- Added a 70-item/120-minute weighted mock mode, answer revision/navigation, exact multiple-response selection, deferred answer feedback and raw-score disclosure.
- Added option-by-option answer review and official source links.
- Added domain progress reporting.
- Added immutable question snapshots and display ordering to quiz-session answers so category replacement does not rewrite completed quiz reviews. Schema v3→v4 migration performs best-effort snapshots for old sessions while their source question rows still exist.
- The category replacement operation reports progress/bookmarks retained for exact IDs and removed progress for replaced IDs; historical session records are independent of the live question table.
- Removed the Expo config property `newArchEnabled`, which caused the reported schema failure, and added Expo Router's missing `expo-constants` and `expo-linking` peer dependencies.
- CI now pins Python 3.12, runs Expo Doctor, TypeScript, lint, Jest, collection validation, SQLite smoke tests and a clean Android release build. Release publication is restricted to pushes to `main`.

## Verification performed in the available environment

| Check | Result |
|---|---|
| Build collection from authored definitions | PASS |
| Python collection validator | PASS |
| Eight-domain / 24-objective Dec v1.1 exact blueprint check | PASS |
| Duplicate and near-duplicate checks | PASS |
| Question response-count and answer-position checks | PASS |
| Source-host and official guide URL checks | PASS |
| Per-option rationale and objective lesson/source checks | PASS |
| SQLite fresh schema v4 smoke test | PASS |
| SQLite v3→v4 migration/snapshot independence smoke test | PASS |
| TypeScript/TSX transpile syntax check (23 files) | PASS, zero syntax diagnostics |
| Runtime import validator: valid collection accepted | PASS |
| Runtime import validator: six malformed variants rejected | PASS |
| Runtime mock selector: 70 unique questions and expected domain quotas | PASS |
| Runtime multiple-response exact-set scoring | PASS |

## Checks not completed here

This container could not access the npm registry, and the uploaded source did not include `node_modules` or a lockfile. Consequently, the following have **not** been run successfully in this environment: Expo Doctor, full TypeScript semantic typecheck, ESLint, Jest through the installed project dependencies, Expo prebuild or the Android Gradle APK build. Transpilation confirms TypeScript/TSX syntax only; it is not a substitute for a semantic typecheck or native build.

The CI workflow generates a lockfile on the first online run, installs from it with `npm ci`, and uploads the lockfile as an artifact. Commit that generated `package-lock.json` from the first successful run so subsequent builds are locked and reproducible. Do not treat this source handoff as a green CI build until the GitHub workflow completes.

## Remaining quality limitation

The collection has been curated and mechanically checked against the December guide's structure, source policy and item format. These checks cannot establish psychometric equivalence to Anthropic's live item bank, statistical item difficulty, discrimination, or the proprietary distribution of unscored items. Before commercial or high-stakes release, a qualified subject-matter reviewer should perform an independent content review and pilot the items with representative candidates. The current editorial difficulty labels should be recalibrated from pilot evidence rather than presented as official classifications.
