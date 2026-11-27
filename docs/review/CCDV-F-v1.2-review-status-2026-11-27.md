# CCDV-F v1.2 provisional question review — status (2026-11-27)

## Scope

The frozen review queue contains **1,219 provisional questions**: 317 exam-practice questions and 902 knowledge checks. The December 7, 2026 exam guide is the only target blueprint. The full bank is preserved unchanged while reviews are underway.

## Progress

| Work unit | Records | First-pass complete | Independent pass | Promoted |
|---|---:|---:|---:|---:|
| Priority triage P00 | 11 | 11 | 0 | 0 |
| Exam batch E01 | 25 | 25 | 0 | 0 |
| Exam batch E02 | 25 | 25 | 0 | 0 |
| Unique question IDs covered (P00 ∪ E01 ∪ E02) | 60 | 60 | 0 | 0 |
| Remaining first-pass queue | 1,159 | 0 | — | 0 |

`exam-0010` is in both P00 and E01. E02 covers a separate range (`exam-0026`–`exam-0050`), so 11 + 25 + 25 work-unit records represent 60 unique question IDs, not 61. Every reviewed question remains `legacy-provisional`, `mockEligible=false`, and `independent_verification=PENDING`.

## E01 findings

- Two confirmed answer-key defects: `exam-0015` and `exam-0025`. Both treat Agent SDK `allowed_tools` as an exclusive allowlist. The current official permissions guide distinguishes `allowed_tools` (auto-approval/permission behavior) from `disallowed_tools` (tool/call restriction).
- One multiple-response mismatch: `exam-0020` keys a second response unrelated to the turn-budget scenario.
- Four duplicate/near-duplicate families require deduplication or genuinely different decisions: `exam-0007`/`exam-0009`, `exam-0005`/`exam-0010`, `exam-0002`/`exam-0011`, and `exam-0012`/`exam-0013`.
- `exam-0018` overlaps the hook lifecycle decision in `exam-0017`; it should test a distinct hook event or be retired.
- Recurring weakness: generic filler distractors and explanations that mostly repeat the answer rather than explain why alternatives are wrong.
- No E01 records were edited or promoted in this first pass.

## E02 findings

- `exam-0031` is a critical content defect: it claims `allowed_tools` is an exclusive tool allowlist. Current official Agent SDK permissions documentation says unlisted tools remain available and are evaluated by the permission mode; `disallowed_tools` is the removal/deny mechanism.
- `exam-0032`, `exam-0033`, and `exam-0034` falsely state that the December exam guide names PydanticAI, Strands and/or LangGraph. The current guide does not name those frameworks in Domain 1. Retire or replace the family; do not repair only the citation.
- `exam-0028` and `exam-0029` are near-duplicate Agent SDK spend-budget items. Their “hard cap” wording is too absolute because the official Cookbook says spend can already have exceeded the configured budget when the terminal budget error is raised.
- Multiple-response key mismatches: `exam-0040`, `exam-0045`, and `exam-0050` each key at least one statement that does not answer the stated scenario.
- `exam-0042` gives an incomplete answer to what an application must do after `stop_reason: tool_use`; the full client contract is execute each tool, preserve the assistant content, return matching `tool_result` blocks, and continue.
- Objective re-mapping is needed for Messages API tool-use/parallel-call items (`exam-0035`, `exam-0037`, `exam-0042`, `exam-0044`), tool-set design (`exam-0036`), and context bloat (`exam-0039`).
- Duplicate/overlap families include spend budget (`exam-0028`/`exam-0029`), unsupported framework-name attribution (`exam-0032`–`exam-0034`), `end_turn` termination (`exam-0038`/`exam-0041`), and memory (`exam-0043`/`exam-0047`).
- No E02 records were edited or promoted in this first pass.

## Review method

Each item is checked independently against: (1) exact December objective; (2) current official product/spec documentation; (3) answer-key correctness by solving the prompt before viewing the key; (4) every distractor; (5) explanation quality; (6) duplicates and cross-bank conflicts; (7) exam format/response count; and (8) source freshness/version. Every proposed change keeps the original prompt/options/key and an explicit before/after diff.

A separate second reviewer must re-open the official source and solve the item without relying on the first-pass conclusion. Same-reviewer rechecking may be recorded as an adversarial self-check but not as independent approval. No item enters a timed mock pool until both passes and any adjudication are complete.

## Next work

1. Independent, blind re-solve of E01 and E02 (50 records across the two batches, plus the P00 overlap review), with fresh source opening and option-by-option verification.
2. Continue E03–E13 for the remaining exam-practice queue; record each question's first-pass verdict and stage before/after fixes without editing the live collection.
3. Process K01–K37 (902 knowledge checks) by objective using the learning-quality gate, not exam-item rules.
4. Run cross-bank consistency, duplicate, source freshness, objective coverage, blueprint distribution and mock-pool eligibility checks.
5. Promote only after first-pass review, independent blind verification, adjudication of disagreements, and all blocking findings are closed.

The detailed E02 first-pass findings are in `CCDV-F-v1.2-batch-E02-first-pass-review.md`. All E02 records remain provisional; their original content has not been changed.
