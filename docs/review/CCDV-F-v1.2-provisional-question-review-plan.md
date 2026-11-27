# CCDV-F v1.2 — Individual review plan for provisional questions

## 1. Scope and target

The review covers exactly the 1,219 questions marked `reviewStatus=legacy-provisional` in `src/content/claude-certified-developer-foundations.json`:

- 317 `exam-practice` questions.
- 902 `knowledge-check` questions.

The sole target is the Claude Certified Developer — Foundations Exam Guide v1.1, effective 2026-12-07 (CCDV-F). The November blueprint is not a target. The guide determines the exam objectives, domain weights, item format, number of responses to select, duration and scoring caveats. Technical correctness must be established from the relevant current official Anthropic or MCP documentation, not from the exam guide alone.

The 164 questions already tagged `december-blueprint-structured-review` are outside this 1,219-item queue. They remain in their existing eligibility pool; this plan does not silently upgrade their review status.

## 2. Review principles

1. **Question-by-question, not sample-only.** Every provisional item receives an explicit decision. Passing a batch-level structural check does not validate its members.
2. **Source-first.** Open the exact official document and relevant section supporting each technical claim. A URL being on an official domain is not proof that it supports the claim.
3. **Guide versus technical source separation.** The exam guide is authoritative for exam scope and format; Anthropic product documentation is authoritative for Anthropic API, Claude Code and Managed Agents behavior; the MCP specification is authoritative for MCP protocol behavior.
4. **Traceable in-place repair.** Preserve the immutable original question snapshot and stable ID. During the same first-pass review, repair, rewrite, remap or retire each item as justified; record every changed stem, option, answer, explanation, source or objective mapping in a before/after audit record. Do not defer accepted fixes to a later collection-wide repair pass.
5. **No unsupported inference.** Mark an item `needs-source` or `retired` when official sources do not support a defensible answer. Do not use general web articles or vendor blogs to fill gaps.
6. **Mock eligibility is earned.** An item enters a timed exam pool only after all exam-item gates pass. Knowledge checks remain learning items and are not automatically promoted to exam questions.
7. **Version-sensitive facts are dated.** Models, API headers, features, pricing, MCP versions, SDK flags and product names require a current official source and a `verifiedAt` date.

## 3. Required per-question review record

For every question, record:

- Stable question ID and original legacy ID.
- Purpose: exam-practice or knowledge-check.
- Exact December 7 objective and section mapping.
- Each technical claim being assessed.
- Official source ID, page title, canonical URL, subsection/anchor and version/date.
- Evidence note: the exact behavior the source establishes (paraphrased, not copied wholesale).
- Answer-key verdict, including a separate verdict for every selected response in multiple-response items.
- Stem verdict: clarity, sufficient context, no hidden assumptions, realistic task.
- Distractor verdict: plausible, mutually distinguishable, same decision level, and demonstrably incorrect for the stated scenario.
- Explanation verdict: why the answer is right and why tempting alternatives are wrong.
- Duplicate/near-duplicate family ID and cross-item consistency verdict.
- Difficulty label as an editorial estimate only; do not claim it is an official Anthropic difficulty classification.
- Disposition: `verified`, `revised-verified`, `needs-source`, `needs-rewrite`, or `retired`.
- Repair action and state; exact before/after JSON diff; revised record version/hash; and any replacement or retirement rationale.
- Post-revision independent-verification result and rationale, kept separate from the first-pass verdict.
- Mock eligibility and rationale, reviewer, review date and reviewer notes.

## 4. Review gates

### Gate A — Mechanical integrity (all 1,219)

Run before manual review and again after every batch:

- IDs unique; objective and domain IDs valid.
- Exactly four answer options for the current exam style unless the blueprint explicitly authorizes another format.
- Option IDs unique and every correct-answer ID exists.
- `selectCount` matches the answer-key cardinality.
- Single-choice has exactly one key; multiple-response has exactly the declared number.
- Prompt explicitly states `Select 1 response` or `Select N responses` for exam-style items.
- Source IDs resolve; URLs are HTTPS and point to approved official domains.
- Exact and normalized near-duplicate prompts and answer-option sets are identified.
- No missing explanation, malformed data, or duplicate ID after import/merge.

Mechanical success is not a content pass.

### Gate B — Technical truth and objective alignment

For each item, inspect the cited official source. Confirm every claim, precondition, limitation, role boundary and version-dependent detail. Confirm that the item genuinely tests one of the December guide objectives. A question that is technically true but outside the objective is either remapped with evidence or retired from this certification bank.

### Gate C — Assessment quality (exam-practice only)

- Scenario provides enough information to make one best decision (or exactly N correct responses).
- It tests application/diagnosis/design rather than merely recalling an isolated phrase, where the objective calls for application.
- There is no second defensible answer under the stated facts.
- Distractors reflect realistic misconceptions, not unrelated filler or obviously unsafe choices.
- No grammatical, length, option-position or wording clue gives away the answer.
- The prompt does not reveal the answer in its setup or explanation.
- Explanation teaches the key distinction and addresses plausible distractors.
- The item is not a clone of another item; repeated objectives must assess meaningfully different decisions.

The guide does not publish a universal word-count target or an official beginner/intermediate/advanced taxonomy. Do not impose invented exam rules. Use editorial difficulty labels only for learner progression.

### Gate D — Learning quality (knowledge-check only)

- The item checks a clearly stated lesson outcome.
- It tests one meaningful concept at a time.
- The correct answer and explanation are precise and source-supported.
- Distractors reveal a likely misconception rather than random unrelated facts.
- The wording supports retrieval practice and is not needlessly ambiguous.
- The item adds learning value beyond a duplicate paraphrase.

Knowledge checks do not need to imitate scenario exam questions, but they must help the learner understand and retain the objective.

### Gate E — Independent final verification and release

A second reviewer must re-open the original question, inspect the official source directly, and independently solve the item before seeing the first-pass recommendation. The second reviewer records a separate answer-key verdict and evidence note. Any disagreement, security-sensitive item, version-sensitive feature, multiple-response item, or item with a changed key requires adjudication. A second pass performed by the same reviewer is useful as an adversarial self-check but must not be labelled independent. Record reviewer identity and date. Only after the independent check and any adjudication can an exam-practice item become `mockEligible=true`.

## 5. Work order and batch plan

### Stage 0 — Baseline, mapping and automated triage

- Freeze a read-only copy of the v1.2 JSON as the audit baseline (`baseline/CCDV-F-v1.2-provisional-baseline.json`) and record SHA-256 hashes for the full collection and provisional subset.
- Generate the 1,219-row tracker from the exact `legacy-provisional` records.
- Run duplicate, key-shape, source-resolution and objective-mapping checks over all records.
- Build duplicate families; do not delete or merge items automatically.
- Revalidate previously reported high-risk IDs against their current v1.2 content. IDs can retain their string while item content has been transformed during a merge; prior audit notes are leads, not assumed findings.

### Stage 1 — Exam-practice questions (317 items)

Review all 317 first because they are the only legacy records intended for exam simulation. E01–E04 were completed using the original 25-question boundaries. From E05 onward, use delivery batches of up to 40 questions, kept in stable objective order and processed in four internal review blocks of 10 (final blocks may be smaller). The internal blocks are for omission control only; each question receives the full individual review. Within the queue, review previously flagged/security-sensitive and multiple-response records early, but do not assume any previous flag is still valid without re-reading the current item. A separate P00 priority pass may triage high-risk items first; it is not a substitute for their full objective/source/question review in the regular queue or for the independent second pass.

Per 10-question internal block, use one integrated review-and-repair workflow: (1) freeze the exact input records and retain the immutable baseline; (2) run mechanical precheck; (3) inspect each official source and cited subsection; (4) solve each question independently before reading its current key; (5) evaluate every option and each keyed response; (6) check objective fit and duplicate families; (7) decide the disposition and immediately repair, rewrite, remap or retire the item in the working collection where evidence supports that action; (8) write the exact before/after diff and source evidence to the audit record; (9) send the revised item for independent blind re-solving against the source, without exposing the first-pass answer; (10) adjudicate any disagreement; (11) synchronize the tracker and collection record; and (12) run block regression checks. The working collection is updated as each item is completed; it is not necessary to wait for the entire 1,219-item queue and then run a separate manual repair pass. The frozen baseline is never edited. A revised item stays `mockEligible=false` and retains its provisional status until post-revision independent verification and adjudication pass.

### Stage 2 — Knowledge checks (902 items)

Review in stable batches of 40 actual records (final batch smaller), kept in stable domain/objective order and processed in internal blocks of 10. Apply the same integrated review-and-repair workflow: update the working collection and its before/after audit record as each knowledge check is completed, rather than scheduling a separate collection-fix pass after all 902 reviews. Validate learning value and lesson alignment rather than forcing every item into exam-style scenarios. Collapse or retire only true duplicates; retain useful questions that test different misconceptions or retrieval cues. Knowledge checks are also source-checked and repaired during their first pass, but they are not made mock eligible by that process.

### Stage 3 — Cross-bank consistency

After individual reviews:

- Check that the same concept has consistent answers and terminology across lessons, knowledge checks and exam items.
- Check no retired/revised version remains in a live question set.
- Re-run exact and semantic duplicate checks.
- Validate objective distribution and identify objectives with too many shallow recall items or too few applied items.
- Rebalance only where content warrants it; do not create filler to hit a numerical target.
- Check that the source metadata still reflects current official documentation.

### Stage 4 — Release and mock-pool promotion

- Produce reviewed, revised, retired and needs-source totals by domain/objective.
- Keep unresolved records out of timed mock pools.
- Promote exam questions only after Gates A–E pass.
- Knowledge checks stay in learning mode unless explicitly redesigned and reviewed as exam-practice items.
- Regenerate a 70-item weighted mock form only from eligible questions, with no duplicates, correct `Select N` instructions and auditable selection metadata.

## 6. Batch sizing and queue — revised 2026-11-27

The original plan used 25-question batches: 13 exam-practice batches and 37 knowledge-check batches (50 total). To reduce repeated setup and reporting overhead without reducing question-level scrutiny, the forward delivery batch size is now **40 actual records**, processed in four internal blocks of 10. Every question still receives the full review gates and its own recorded verdict. The internal blocks are not samples and no batch can be marked complete until every item has been reviewed.

Completed exam batches E01–E04 retain their original boundaries of 25 items each. The remaining 217 exam-practice records are scheduled as:

| Batch | Range | Actual count |
|---|---|---:|
| E01 | exam-0001–exam-0025 | 25 — complete |
| E02 | exam-0026–exam-0050 | 25 — complete |
| E03 | exam-0051–exam-0075 | 25 — complete |
| E04 | exam-0076–exam-0100 | 25 — complete |
| E05 | exam-0101–exam-0140 | 40 — complete |
| E06 | exam-0141–exam-0180 | 40 |
| E07 | exam-0181–exam-0220 | 40 |
| E08 | exam-0221–exam-0260 | 40 |
| E09 | exam-0261–exam-0300 | 39 (`exam-0291` is absent) |
| E10 | exam-0301–exam-0318 | 18 |

The 902 knowledge checks are grouped into K01–K23: K01–K22 contain 40 actual records each and K23 contains 22. The groups remain in stable question-ID/objective order. Overall, the revised schedule uses 33 delivery batches rather than 50 (17 fewer; 34% reduction).

The canonical active tracker is `docs/review/CCDV-F-v1.2-provisional-question-review-tracker.csv`; the project-root `CCDV-F-v1.2-provisional-question-review-tracker-updated.csv` is a synchronized mirror. Their `review_batch` labels reflect this revised schedule; `review_order`, original question IDs and existing verdict fields are preserved. Exact question boundaries and internal block boundaries are recorded in `CCDV-F-v1.2-revised-batch-schedule-2026-11-27.csv`.

## 7. Exit criteria

The 1,219 provisional questions are not considered reviewed until all 1,219 have a recorded disposition and source evidence. The task is complete only when:

- 100% have individual Gate B plus the appropriate Gate C or D assessment.
- Every `verified` or `revised-verified` result passes the independent answer-key pass.
- All changed items retain before/after traceability.
- No `needs-source`, `needs-rewrite`, or `retired` item is mock eligible.
- Final automated validators pass on the exact import JSON.
- The final report lists every unresolved issue and release-eligibility count by domain.

## 8. First review batch — P00

The P00 first-pass source and item analysis has been completed for the following current v1.2 records: `exam-0010`, `exam-0260`, `exam-0262`, `exam-0270`, `exam-0275`, `exam-0282`, `exam-0284`, `exam-0285`, `exam-0288`, `exam-0297`, `exam-0298`. Detailed findings are in `CCDV-F-v1.2-provisional-batch-P00-initial-findings.md`; first-pass verdicts are recorded in the tracker. The P00 status is a triage/source review only. All 11 remain `legacy-provisional`, `mockEligible=false`, and must still pass the full normal-batch gates and independent answer-key review. E05 (`exam-0101`–`exam-0140`) has now completed its full first-pass review and collection repair. Next, continue at E06 (`exam-0141`–`exam-0180`) under the revised 40-question delivery policy; all 11 P00 items must still pass their normal-batch gates and any required independent verification.

## 9. Authoritative source policy

Allowed evidence is limited to:

- The December 7, 2026 CCDV-F Exam Guide for exam scope, objectives, format, blueprint and scoring.
- Current official Anthropic documentation at `platform.claude.com` and `code.claude.com` for Claude API, models, Managed Agents, Agent SDK and Claude Code behaviors.
- The official MCP specification and release material at `modelcontextprotocol.io` for protocol details.

A source link is not evidence by itself. Record the relevant subsection and what it establishes. When official material does not answer the claim, mark the item `needs-source` or retire/rewrite it rather than importing third-party claims.


## 10. Integrated collection repair — effective 2026-11-27

The review is now **review-and-repair**, not review-only. The first-pass reviewer must correct the working question collection during the same question-level review whenever a supported correction is possible. A separate collection-wide repair pass after all 1,219 first-pass reviews is not part of the plan.

Operating rules:

- The frozen v1.2 baseline under `docs/review/baseline/` remains immutable and is used to prove lineage and preserve original wording.
- The active working collection is `src/content/claude-certified-developer-foundations.json`. After each item is fully assessed, apply its evidence-supported correction, rewrite, objective remapping or retirement decision there and record the exact before/after diff in a versioned audit/repair ledger.
- Keep `mockEligible=false` while a revised exam item awaits independent blind verification. Do not present a first-pass repair as a fully released item.
- The independent verifier receives the revised item and official source, solves it without seeing the first-pass key or recommendation, and records a separate result. Any disagreement is adjudicated before promotion.
- If an item cannot be made defensible, mark it `needs-source`, `needs-rewrite` or `retired` in the review ledger and keep it excluded from mock exams; do not manufacture an answer merely to fill a slot.
- The end-of-project cross-bank checks remain necessary, but they are regression/consistency checks, not a deferred pass to repair all 1,219 questions.

**Transition for already-reviewed E01–E04 — backfill complete:** all 100 E01–E04 records (`exam-0001`–`exam-0100`) have now been repaired in the active working collection from their existing question-level first-pass findings. The original first-pass reports and immutable baseline are preserved. Per-question before/after audit records are stored under `docs/review/repairs/E01/` through `E04/`; the repair ledger and tracker contain the matching revised-record hashes. No full first-pass review was repeated. E01/E02's 50 earlier blind checks were conducted on the pre-revision versions and do not count as verification of the revised items. All 100 revised records therefore require post-revision independent blind verification.

**Current implementation state — 2026-11-27:** E01–E05 first-pass review and collection repair are complete (140/140). The active application question JSON has changed; the immutable 1,219-record baseline has not. Post-revision independent verification is 0/140, and mock promotions remain 0. The E01–E05 revised-item blind-verification queue is separate and may proceed in parallel. The next first-pass-and-repair batch is E06 (`exam-0141`–`exam-0180`) in four internal blocks of 10; do not repeat completed first-pass analysis for E01–E05.

## 11. Current execution status — 2026-11-27

The audit baseline and 1,219-record provisional queue remain frozen. The only target is the December 7, 2026 CCDV-F Exam Guide v1.1.

| Work unit | Records | Full first pass | Collection repair | Post-revision independent blind verification | Mock promotion |
|---|---:|---:|---:|---:|---:|
| P00 priority/source triage | 11 | Triage only; not a full first pass | Not part of repair count | 0 | 0 |
| E01 | 25 | 25 / 25 | 25 / 25 | 0 / 25 (pending) | 0 |
| E02 | 25 | 25 / 25 | 25 / 25 | 0 / 25 (pending) | 0 |
| E03 | 25 | 25 / 25 | 25 / 25 | 0 / 25 (pending) | 0 |
| E04 | 25 | 25 / 25 | 25 / 25 | 0 / 25 (pending) | 0 |
| E05 | 40 | 40 / 40 | 40 / 40 | 0 / 40 (pending) | 0 |
| **Unique full first-pass records** | **140** | **140 / 1,219** | **140 / 140 repaired** | **0 / 140 revised items verified** | **0** |

The P00 triage overlaps the regular queue and is not included in the full first-pass count. All 140 completed full first-pass items are exam-practice questions; no knowledge check has completed its full first pass. The historical 50 E01/E02 blind checks were performed on the original versions; they do not count as verification of revised versions. All 140 revised items remain provisional and `mockEligible=false`. No promotion has occurred.

E04's first-pass quality-dimension results were: technical correctness 20 pass/5 partial; objective alignment 12/6/7; exact answer key 18/4/3; distractor quality 0/0/25; explanation quality 1/21/3. See the E04 report. E05's 40 replacement scenarios test API error/retry behavior, streaming semantics, token counting, citations, structured output, Files API and Claude Code setting scopes; all 40 have their own source-evidenced before/after audit.

### Next sequence — parallel verification and E06 review-and-repair

1. Send the answer-key-free E01–E04 packet and the E05 packet to independent reviewers. They must solve the revised items against official sources before receiving answer keys, explanations or first-pass findings.
2. After independent answers and evidence are locked, release the owner-only explanation/rationale supplement for Stage 2 explanation-quality assessment. Adjudicate every disagreement and update the verification records. Do not count self-review as independent verification.
3. Keep all 140 revised questions `mockEligible=false` until verification and adjudication pass. Promote only individually cleared items; do not batch-promote.
4. Continue E06 (`exam-0141`–`exam-0180`) as integrated review-and-repair in four internal blocks of 10. Write each completed item into the working collection and repair ledger during that block.
5. Apply the same review-and-repair method to E07–E10 and K01–K23. For every revised exam item, independent blind verification follows repair before release eligibility.
6. Run cross-bank consistency, duplicate/conflict analysis, source freshness, objective coverage, blueprint distribution and mock-pool eligibility checks as regression/release gates. Repair and re-verify any issue found; do not silently defer it.

Every question remains provisional until its technical claim, exact answer key, distractors, explanation and December objective mapping pass. The integrated workflow removes a separate manual repair pass; it does not remove independent blind verification or final regression/release gates.


## 12. E05 execution result — 2026-11-27

E05 (`exam-0101`–`exam-0140`) has completed integrated first-pass review and collection repair. All 40 revised items were written to the active application JSON with per-question before/after audit records, option rationales, objective mappings and current official source references. The final full-bank duplicate/source-quality pass refined `exam-0102` (required `anthropic-version` header after removing a repeated HTTP 400 retry item), `exam-0103` (browser-origin CORS), `exam-0105` (Messages request-size versus Files API upload/reference), `exam-0106` (request-id diagnostics after removing a duplicate retry-after item), `exam-0128` (`oneOf` versus supported `anyOf`), `exam-0130` (explicit grammar limits), `exam-0139` (managed-settings propagation timing) and `exam-0140` (local managed policy versus server-managed cloud settings). The question-by-question report reproduces the final live JSON records and their keys. The canonical `validate_repair_audit.py` covers E01–E05 (140 items) and reports zero discrepancies. E05 has zero mock promotions. E06 (`exam-0141`–`exam-0180`) is next. The E01–E05 independent-verification queue remains separate and can run in parallel.
