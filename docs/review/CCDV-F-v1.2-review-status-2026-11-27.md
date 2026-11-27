# CCDV-F v1.2 provisional question review — consolidated status (2026-11-27)

## Scope and baseline

The frozen provisional queue contains **1,219 questions**: 317 exam-practice items and 902 knowledge checks. The sole target is the Claude Certified Developer – Foundations Exam Guide v1.1 effective **December 7, 2026**. The 164 records previously tagged `december-blueprint-structured-review` are outside this provisional queue. The immutable v1.2 baseline remains unchanged.

## Current progress

| Workstream | Records | Full first pass | Collection repair | Post-revision independent blind verification | Mock promotions |
|---|---:|---:|---:|---:|---:|
| E01 (`exam-0001`–`exam-0025`) | 25 | 25 | 25 | 0 / 25 | 0 |
| E02 (`exam-0026`–`exam-0050`) | 25 | 25 | 25 | 0 / 25 | 0 |
| E03 (`exam-0051`–`exam-0075`) | 25 | 25 | 25 | 0 / 25 | 0 |
| E04 (`exam-0076`–`exam-0100`) | 25 | 25 | 25 | 0 / 25 | 0 |
| **Unique full first-pass records** | **100** | **100 / 1,219** | **100 / 100 repaired** | **0 / 100** | **0** |

The 11-item P00 priority triage is not counted as a completed full first pass. It overlaps the regular exam queue. No knowledge-check item has completed its full first pass. E01/E02's 50 initial blind checks were performed on the original versions; they do not verify the revised records. All 100 revised E01–E04 questions remain provisional and `mockEligible=false`.

## Repair transition completed

The working application collection now contains repairs for all 100 E01–E04 questions. The first-pass reports were used as the source for this backfill; the full first-pass analysis was not repeated. Each item has a question-specific audit file with an immutable-baseline `before` snapshot, a revised `after` snapshot, source evidence and a canonical revised-record SHA-256. The repair ledger and tracker agree with the live JSON. The tracker preserves the first-pass stem/objective/source snapshot in its original columns and records the revised collection state separately in `working_prompt`, `working_domain`, `working_objective`, `working_source_ids`, `working_item_type` and `working_answer_key`.

### E01 — exam-0001 to exam-0025

All 25 records repaired, including architecture/runtime selection, least-privilege permissions, Agent SDK/Managed Agents boundaries, hooks, turn limits, sandbox configuration and duplicate-concept separation. See `CCDV-F-v1.2-E01-collection-repair-report.md` and `repairs/E01/`.

### E02 — exam-0026 to exam-0050

All 25 records repaired. Corrections distinguish dynamic workflow barriers, hook timing, SDK run-budget versus Managed Agents session-budget behavior, tool loop/stop reasons, context management, memory, credential placement, refusal and parallel tool execution. See `CCDV-F-v1.2-E02-collection-repair-report.md` and `repairs/E02/`.

### E03 — exam-0051 to exam-0075

All 25 records repaired. Generic requirements/lifecycle content was replaced with guide-aligned agent, evaluation, configuration, Messages API, Files API, Batch API and MCP connector scenarios. The revised orchestrator item tests evidence-dependent sequential routing rather than duplicating independent parallel subagents; a separate item tests resuming a stateful Managed Agents session. See `CCDV-F-v1.2-E03-collection-repair-report.md` and `repairs/E03/`.

### E04 — exam-0076 to exam-0100

All 25 records repaired. API items now test exact streaming events, response fields, token usage, tool-result correlation, Batch API lifecycle, model-dependent tool forcing, thinking configuration, API error/retry handling, Files/integration behavior and deployment configuration. Generic REST/refactoring filler was replaced with Claude-specific integration scenarios. See `CCDV-F-v1.2-E04-collection-repair-report.md` and `repairs/E04/`.

## Independent verification and promotion

**Post-revision independent verification: 0/100.** The prior E01/E02 blind review (50 items) assessed the pre-revision records and cannot be reused as a verification of the revised collection. E03/E04 also await post-revision blind verification. A separate answer-key-free packet is provided at `docs/review/blind-verification/E01-E04-post-repair-blind-packet.json`; it withholds correct answers, explanations, option rationales and first-pass findings. The independent reviewer must solve each item against the official sources before receiving the staged explanation/rationale supplement.

All 100 repaired records retain `reviewStatus=legacy-provisional` and `mockEligible=false`. No provisional item has been promoted. The pre-existing 140-item mock-eligible pool outside the provisional queue remains unchanged.

## Validation

- Collection validator passed: 1,383 total records, 457 exam-practice and 926 knowledge checks; all 1,219 provisional records retained.
- Existing 140-item mock-eligible pool and 70-item mock form constraints retained.
- Answer-position distributions remain within validator thresholds.
- SQLite schema v6 and migration smoke tests v3→v4→v5→v6 passed.
- All 100 `before` audit snapshots match the immutable baseline; all `after` snapshots match the live app JSON; all canonical hashes match the repair ledger.
- The reproducible `python scripts/validate_repair_audit.py` check passes: 100/100 records reconciled across live collection, immutable baseline, per-question audits, tracker working fields and repair ledger; 0 issues.

## Revised batch strategy

Forward delivery batches use up to **40 questions**, processed in four internal blocks of 10. E01–E04 retain original 25-item boundaries. Exam batches E05–E10 cover the remaining 217 exam-practice questions; knowledge checks K01–K23 cover 902 records. Total: 33 delivery batches rather than 50, a 34% reduction in repeated setup/reporting cycles without reducing individual review depth.

Next first-pass batch: E05, `exam-0101`–`exam-0140` (40 items). It follows completion of the E01–E04 post-revision independent verification/adjudication gate.

## Source-of-truth artifacts

- `CCDV-F-v1.2-review-progress-status.md` — concise project-root progress.
- `CCDV-F-v1.2-review-progress-status.json` — machine-readable synchronized progress.
- `docs/review/CCDV-F-v1.2-provisional-question-review-tracker.csv` — canonical question-level tracker; root `...-updated.csv` is a synchronized mirror.
- `docs/review/CCDV-F-v1.2-collection-repair-ledger.csv` — original/revised hashes and repair state for all 1,219 records.
- `docs/review/repairs/E01/` through `E04/` — 100 individual before/after audit records.
- `docs/review/blind-verification/E01-E04-post-repair-blind-packet.json` — answer-key-free independent-verification packet.
- `docs/review/CCDV-F-v1.2-revised-batch-schedule-2026-11-27.csv` — revised batch schedule.
