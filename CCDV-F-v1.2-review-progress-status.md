# CCDV-F v1.2 provisional review progress — 2026-11-27

Target: Claude Certified Developer – Foundations Exam Guide v1.1, effective December 7, 2026 only.

## Completed first-pass review and repair backfill
- E01: `exam-0001`–`exam-0025` — 25/25 first pass complete; 25/25 repaired.
- E02: `exam-0026`–`exam-0050` — 25/25 first pass complete; 25/25 repaired.
- E03: `exam-0051`–`exam-0075` — 25/25 first pass complete; 25/25 repaired.
- E04: `exam-0076`–`exam-0100` — 25/25 first pass complete; 25/25 repaired.

## Progress
- Full first-pass reviews: **100 / 1,219**.
- Collection repair backfill: **100 / 100 reviewed items repaired in the working application JSON**.
- Revised question versions independently blind-verified: **0 / 100**.
- Historical E01/E02 independent checks: 50/50 original versions; these do **not** verify the revised versions.
- Remaining full first-pass-and-repair work: **1,119** (217 exam-practice, 902 knowledge checks).
- Mock-exam promotions from the provisional queue: **0**.

## Collection and audit integrity
The active application collection `src/content/claude-certified-developer-foundations.json` contains the 100 repaired records. The immutable baseline `docs/review/baseline/CCDV-F-v1.2-provisional-baseline.json` is unchanged. Each repaired item has a per-question before/after audit record under `docs/review/repairs/E01/` through `E04/`; its `before` record matches the baseline, its `after` record matches the live collection, and its canonical hash matches the repair ledger. All 100 remain `reviewStatus=legacy-provisional` and `mockEligible=false`.

## Validation
- Collection validator: passed; 1,383 total questions retained, including all 1,219 provisional records.
- Existing mock pool: 140 eligible items retained; 70-item mock form constraints still pass.
- SQLite schema v6 and v3→v4→v5→v6 migration smoke tests: passed.
- `python scripts/validate_repair_audit.py`: passed; 100/100 live records, baseline snapshots, audit after-images, tracker working fields and ledger hashes reconciled; 0 discrepancies.
- Answer-position distributions remain within the collection validator's bounds.

## Next work
1. Independently blind-verify the 100 revised E01–E04 questions using `docs/review/blind-verification/E01-E04-post-repair-blind-packet.json`. The packet omits answer keys, explanations and first-pass findings.
2. Collect independent answers and evidence first. Only then expose the staged explanation/rationale supplement for explanation-quality review and adjudication.
3. Keep all items mock-ineligible until individually cleared.
4. After this verification gate, continue E05 (`exam-0101`–`exam-0140`) as integrated review-and-repair in four internal blocks of 10.

## Batch policy
Forward delivery batches contain up to 40 records, processed in internal blocks of 10. E01–E04 retain their original 25-question boundaries. The revised schedule contains 33 delivery batches (10 exam-practice, 23 knowledge-check) rather than 50; the 34% reduction is administrative only and does not reduce per-question review depth.
