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
4. **No silent repair.** Preserve the original question snapshot and ID. Record every changed stem, option, answer, explanation, source or objective mapping in the audit record.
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

Review all 317 first because they are the only legacy records intended for exam simulation. Work in stable batches of 25 (last batch smaller), grouped by official domain and objective. Within the queue, review previously flagged/security-sensitive and multiple-response records early, but do not assume any previous flag is still valid without re-reading the current item. A separate P00 priority pass may triage high-risk items first; it is not a substitute for their full objective/source/question review in the regular queue or for the independent second pass.

Per batch: (1) freeze the exact input records; (2) run mechanical precheck; (3) inspect each source and cited subsection; (4) solve each question independently before reading its current key; (5) evaluate every option and each keyed response; (6) check objective fit and duplicates; (7) draft any revision with before/after diff; (8) have a second reviewer re-solve and re-open the source; (9) adjudicate; (10) update tracker and versioned JSON; (11) run batch regression checks. Do not edit the import collection while the batch is still under review.

### Stage 2 — Knowledge checks (902 items)

Review in stable batches of 25, grouped by the same domain/objective hierarchy. Validate learning value and lesson alignment rather than forcing every item into exam-style scenarios. Collapse or retire only true duplicates; retain useful questions that test different misconceptions or retrieval cues.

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

## 6. Batch sizing and queue

The queue is 317 exam-practice items (13 batches of up to 25) followed by 902 knowledge checks (37 batches of up to 25): 50 planned batches total. Each batch must be completed and its output verified before the next begins. A smaller batch is preferable to rushing through source-heavy or ambiguous questions.

The tracker file `CCDV-F-v1.2-provisional-question-review-tracker.csv` contains one row per provisional question, stable IDs, objective, source IDs, original prompt, track, priority, sequence and batch number. Review decisions are to be written into that tracker and mirrored into the versioned JSON audit metadata.

## 7. Exit criteria

The 1,219 provisional questions are not considered reviewed until all 1,219 have a recorded disposition and source evidence. The task is complete only when:

- 100% have individual Gate B plus the appropriate Gate C or D assessment.
- Every `verified` or `revised-verified` result passes the independent answer-key pass.
- All changed items retain before/after traceability.
- No `needs-source`, `needs-rewrite`, or `retired` item is mock eligible.
- Final automated validators pass on the exact import JSON.
- The final report lists every unresolved issue and release-eligibility count by domain.

## 8. First review batch — P00

The P00 first-pass source and item analysis has been completed for the following current v1.2 records: `exam-0010`, `exam-0260`, `exam-0262`, `exam-0270`, `exam-0275`, `exam-0282`, `exam-0284`, `exam-0285`, `exam-0288`, `exam-0297`, `exam-0298`. Detailed findings are in `CCDV-F-v1.2-provisional-batch-P00-initial-findings.md`; first-pass verdicts are recorded in the tracker. The P00 status is a triage/source review only. All 11 remain `legacy-provisional`, `mockEligible=false`, and must still pass the full normal-batch gates and independent answer-key review. Next, continue the 317 exam-practice questions in the established E01–E13 objective order.

## 9. Authoritative source policy

Allowed evidence is limited to:

- The December 7, 2026 CCDV-F Exam Guide for exam scope, objectives, format, blueprint and scoring.
- Current official Anthropic documentation at `platform.claude.com` and `code.claude.com` for Claude API, models, Managed Agents, Agent SDK and Claude Code behaviors.
- The official MCP specification and release material at `modelcontextprotocol.io` for protocol details.

A source link is not evidence by itself. Record the relevant subsection and what it establishes. When official material does not answer the claim, mark the item `needs-source` or retire/rewrite it rather than importing third-party claims.


## 10. Current execution status — 2026-11-27

The audit baseline and tracker are frozen. The current tracker contains 1,219 provisional records: 317 exam-practice items and 902 knowledge checks. Only the December 7, 2026 CCDV-F Exam Guide v1.1 is the target blueprint.

| Work unit | First-pass status | Independent verification | Mock promotion |
|---|---:|---:|---:|
| Priority security/API triage P00 | 11 / 11 | 0 / 11 | 0 |
| Normal exam batch E01 | 25 / 25 | 0 / 25 | 0 |
| Normal exam batch E02 | 25 / 25 | 0 / 25 | 0 |
| Unique records first-pass reviewed | 60 | 0 | 0 |
| Remaining provisional records without first pass | 1,159 | — | 0 |

P00 and E01 overlap on `exam-0010`; E02 covers `exam-0026`–`exam-0050` and adds 25 new IDs. Therefore P00 ∪ E01 ∪ E02 contains 60 unique records. All 60 remain `legacy-provisional` and `mockEligible=false`, with independent verification pending. The source collection remains unchanged.

E02 first-pass findings include: (a) one critical false security claim about Agent SDK `allowed_tools` (`exam-0031`); (b) three false claims that the December guide names specific frameworks (`exam-0032`–`exam-0034`); (c) spend-budget duplicate/overstatement (`exam-0028`/`exam-0029`); (d) multiple-response key mismatches (`exam-0040`, `exam-0045`, `exam-0050`); (e) an incomplete client tool-use next-step answer (`exam-0042`); and (f) objective misalignment for tool-loop, tool-set and context-management items. See `CCDV-F-v1.2-batch-E02-first-pass-review.md` for question-by-question evidence and disposition.

### Next sequence

1. Conduct independent blind verification of E01 and E02. The second reviewer must reopen each official source, solve the question without seeing the first-pass conclusion, test every option and record agreement/disagreement. Same-reviewer self-check is not independent approval.
2. Process E03–E13 until all 317 provisional exam-practice questions have a first-pass disposition and an independent disposition.
3. Process K01–K37 (902 knowledge checks) by objective, applying Gate D: teachability, conceptual accuracy, misconception detection, explanation quality and source traceability. Do not apply exam-stem criteria blindly to knowledge checks.
4. Run cross-bank duplicate/conflict checks, source freshness checks, blueprint objective coverage, domain weight audit and mock-pool eligibility validation.
5. Promote only after both passes, adjudication of disagreements, resolution of critical/high defects and a successful automated validation run.

The first-pass reviews do not silently change the live JSON. Every proposed correction is staged with the original item, revised item, rationale, official evidence and reviewer decision. It is merged only after independent verification.
