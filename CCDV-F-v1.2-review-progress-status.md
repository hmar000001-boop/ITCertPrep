# CCDV-F v1.2 provisional review progress — 2026-11-27

Target: Claude Certified Developer – Foundations Exam Guide v1.1, effective December 7, 2026 only.

## Completed first-pass review and integrated collection repair
- E01: `exam-0001`–`exam-0025` — 25/25 reviewed and repaired.
- E02: `exam-0026`–`exam-0050` — 25/25 reviewed and repaired.
- E03: `exam-0051`–`exam-0075` — 25/25 reviewed and repaired.
- E04: `exam-0076`–`exam-0100` — 25/25 reviewed and repaired.
- E05: `exam-0101`–`exam-0140` — 40/40 reviewed and repaired.

## Progress
- Full first-pass reviews: **140 / 1,219**.
- Collection repairs: **140 / 140 reviewed records repaired in the working application JSON**.
- Revised items independently blind-verified after repair: **0 / 140**.
- Historical E01/E02 independent checks: 50/50 original versions; they do not verify revised versions.
- Remaining full first-pass-and-repair work: **1,079** (177 exam-practice, 902 knowledge checks).
- Mock-exam promotions from the provisional queue: **0**.

## Collection and audit integrity
The active application collection `src/content/claude-certified-developer-foundations.json` contains 140 repaired records. The immutable baseline `docs/review/baseline/CCDV-F-v1.2-provisional-baseline.json` remains unchanged. Each repaired item has a per-question before/after audit under `docs/review/repairs/E01/` through `E05/`. The before-images match the baseline; after-images match the live collection; canonical hashes match the ledger and tracker working fields. All 140 remain `reviewStatus=legacy-provisional` and `mockEligible=false`.

## E05 content and quality notes
E05 replaced generic template items with source-backed Claude integration scenarios: API error classification and recovery; required raw-REST API version headers; browser-origin CORS and request-size diagnosis; streaming status, event and payload semantics; input-token preflight; citation setup and index semantics; structured-output schema constraints and grammar limits; Files API formats/lifecycle; and managed Claude Code settings deployment. The full-bank duplicate pass removed two hidden overlaps: `exam-0102` now tests the required `anthropic-version` header instead of repeating an HTTP 400 unchanged-request retry item, and `exam-0106` tests `request-id` diagnostics instead of repeating a legacy retry-after item. Further source/competency refinements clarified browser CORS (`exam-0103`), request-size versus Files API upload (`exam-0105`), schema union support (`exam-0128`), grammar limits (`exam-0130`), managed-settings propagation (`exam-0139`) and local/cloud deployment channels (`exam-0140`). The detailed question-by-question report reproduces the final live JSON stems, options, keys, explanations, rationales and source evidence.

## Validation
- Collection validator: passed; 1,383 total records retained (457 exam-practice, 926 knowledge checks), including all 1,219 provisional records.
- Existing 140-item mock-eligible pool and 70-item mock-form constraints remain unchanged.
- SQLite schema v6 and v3→v4→v5→v6 migration smoke tests: passed.
- Repair audit validator: passed; 140/140 revised records reconciled across the live collection, immutable baseline, audit before/after images, tracker and repair ledger; zero discrepancies.
- Answer-position distributions remain within project validator thresholds.

## Independent verification and promotion
Post-revision blind verification is **0/140**. The earlier E01/E02 50-question blind pass tested original versions, not these revisions. All 140 items remain mock-ineligible. Answer-key-free reviewer packets are available for E01–E04 and E05 under `docs/review/blind-verification/`. The E05 packet contains 40 revised items without keys, explanations or first-pass findings.

## Next
- Next first-pass-and-repair batch: **E06, `exam-0141`–`exam-0180` (40 questions)**, in four internal blocks of 10.
- Keep the E01–E05 post-revision independent-verification queue separate and active; it does not block forward first-pass work.
- After an independent reviewer locks all answers and evidence, release the owner-only rationale supplement for Stage 2, adjudicate disagreements and promote only individually cleared items.

## Batch policy
Forward delivery batches contain up to 40 questions, processed in internal blocks of 10. E01–E04 retain their historical 25-question boundaries. The revised schedule contains 33 delivery batches instead of 50; the 34% reduction is administrative and does not reduce question-level scrutiny.
