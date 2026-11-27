# CCDV-F v1.2 — E04 first-pass review (exam-0076–exam-0100)

**Review date:** 2026-11-27  
**Target blueprint:** Claude Certified Developer – Foundations, Exam Guide v1.1, effective 2026-12-07  
**Review type:** First-pass, question-level audit  
**Scope:** The exact 25 question records in `Claude-Certified-Developer-Foundations-v1.2-full.json`; the raw v2 upload was checked for source lineage where a record changed.  
**Release status:** All 25 remain provisional; none is mock eligible. No collection question was modified.

## 1. Review standard

Each question was assessed independently on five required dimensions: (1) technical claim, (2) mapping to one of the December guide’s 24 objectives, (3) exact selected answer(s), (4) distractor quality, and (5) explanation quality. A question cannot pass overall while any dimension remains partial or failed. “Technically true” is not enough if the answer does not answer the stem or if the item is outside the official objective.

The December guide specifies 70 total items (60 scored and 10 unscored), 120 minutes, and scenario-based multiple-choice items that state how many responses to select. It defines Messages API Mechanics as including message structure, tool use, streaming, vision, thinking, prompt caching, structured output, stop reasons and real-time versus batch. Integration Resilience is specifically diagnosis of failing/degraded integration code and error output, including streaming terminal-event errors, retry/fallback across API error classes, and Files API ingestion. Configuration and SDLC Integration is specifically Claude configuration artefacts and version/dependency/CI decisions. [Official guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf)

## 2. Batch-level result

| Dimension | First-pass result |
|---|---:|
| Questions reviewed | 25 / 25 |
| Technical claim fully supported | 20 |
| Technical claim partial / needs scope or nuance | 5 |
| Technical claim failed outright | 0 |
| Objective alignment: pass | 12 |
| Objective alignment: partial | 6 |
| Objective alignment: fail | 7 |
| Exact answer key: pass | 18 |
| Exact answer key: partial | 4 |
| Exact answer key: fail | 3 |
| Distractor quality: fail / rewrite required | 25 |
| Explanation: pass / partial / fail | 1 / 21 / 3 |
| Overall cleared for mock exams | **0** |

Counts describe the primary verdict assigned to each record. Several questions contain a true statement whose scope is conditional or whose selection is nonresponsive to the stem; those are recorded as partial/fail rather than treated as correct exam answers.

## 3. Five-dimension question register

| ID | Technical truth | Objective | Exact key | Distractors | Explanation | Disposition |
|---|---|---|---|---|---|---|
| exam-0076 | PASS | PASS | PASS | FAIL | PARTIAL | Rewrite Distractors |
| exam-0077 | PASS | PASS | PASS | FAIL | PARTIAL | Rewrite Distractors |
| exam-0078 | PASS | PASS | PASS | FAIL | PARTIAL | Consolidate Duplicate |
| exam-0079 | PASS | PASS | PASS | FAIL | PARTIAL | Rewrite Distractors |
| exam-0080 | PARTIAL | PARTIAL | FAIL | FAIL | FAIL | Rewrite Or Replace |
| exam-0081 | PASS | PASS | PASS | FAIL | PARTIAL | Consolidate Duplicate |
| exam-0082 | PASS | PASS | PARTIAL | FAIL | PARTIAL | Correct Answer Text |
| exam-0083 | PASS | PARTIAL | PASS | FAIL | PARTIAL | Remap And Expand Explanation |
| exam-0084 | PASS | PASS | PASS | FAIL | PASS | Rewrite Distractors |
| exam-0085 | PASS | PASS | PASS | FAIL | PARTIAL | Expand Protocol Detail |
| exam-0086 | PARTIAL | PASS | PASS | FAIL | PARTIAL | Scope And Rewrite |
| exam-0087 | PARTIAL | PASS | PARTIAL | FAIL | PARTIAL | Add Model Compatibility |
| exam-0088 | PARTIAL | PASS | PARTIAL | FAIL | PARTIAL | Rewrite To Test Configuration |
| exam-0089 | PASS | PASS | PARTIAL | FAIL | PARTIAL | Make Stop Reason Explicit |
| exam-0090 | PASS | FAIL | PASS | FAIL | PARTIAL | Move To Foundation Or Replace |
| exam-0091 | PASS | FAIL | PASS | FAIL | PARTIAL | Move To Foundation Or Replace |
| exam-0092 | PASS | PARTIAL | PASS | FAIL | PARTIAL | Rewrite As Config Sdlc Scenario |
| exam-0093 | PASS | FAIL | PASS | FAIL | PARTIAL | Move To Foundation Or Replace |
| exam-0094 | PASS | PARTIAL | PASS | FAIL | PARTIAL | Rewrite And Remap |
| exam-0095 | PASS | FAIL | FAIL | FAIL | FAIL | Retire Or Rewrite Single Choice |
| exam-0096 | PASS | PARTIAL | PASS | FAIL | PARTIAL | Rewrite As Config Sdlc Scenario |
| exam-0097 | PASS | FAIL | PASS | FAIL | PARTIAL | Move To Foundation Or Replace |
| exam-0098 | PASS | FAIL | PASS | FAIL | PARTIAL | Rewrite Or Retire |
| exam-0099 | PASS | PARTIAL | PASS | FAIL | PARTIAL | Rewrite As Config Sdlc Scenario |
| exam-0100 | PARTIAL | FAIL | FAIL | FAIL | FAIL | Rewrite As Failure Diagnosis |

## 4. Individual findings and required disposition

### exam-0076

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / advanced  
**Current key:** `A`  
**Verdicts:** technical PASS; objective PASS; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** The keyed image-input capability is supported: image content blocks are valid Messages content. The stem is somewhat ambiguous between an image and a PDF page; current Files documentation distinguishes image support from model-dependent PDF support. Three distractors are generic, obviously unrelated API failure/latency/stop-reason statements. Explanation gives only a generic confirmation.

**Required action.** Specify whether the source is an image or PDF page. Retain only after replacing distractors with plausible alternatives such as PDF document block, image block, OCR preprocessing or a file_id reference, then explain model/file-type support.

### exam-0077

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `B`  
**Verdicts:** technical PASS; objective PASS; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** SSE streaming and progressive event delivery are correctly identified. The stem is aligned with Messages API Mechanics. The three distractors are generic and not plausible streaming implementation mistakes. Explanation mentions the event stream but does not test event boundaries or what a consumer should accumulate.

**Required action.** Use realistic alternatives such as polling, waiting for content_block_stop as the message terminator, or treating the response as one JSON payload. Explain the event sequence and distinguish content_block_stop from message_stop.

### exam-0078

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `C`  
**Verdicts:** technical PASS; objective PASS; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Message Batches API is the appropriate asynchronous facility for latency-tolerant request collections. However this scenario substantially repeats exam-0071, which already asks about high-volume non-urgent overnight requests and batch selection. Distractors are generic and implausible.

**Required action.** Keep only one item for the basic batch-vs-realtime decision. Replace the other with a distinct Batch API operational case (for example result retrieval, batch status lifecycle, or per-request error handling) verified against current Batch docs.

### exam-0079

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `D`  
**Verdicts:** technical PASS; objective PASS; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Messages responses expose input_tokens and output_tokens within usage. The keyed answer directly answers the question. Distractors are generic unrelated statements, so the item tests elimination rather than response inspection.

**Required action.** Use plausible response fields or request fields as distractors (model, stop_reason, max_tokens, usage). Explanation should identify usage as response accounting and avoid implying the two fields exhaust all input accounting when prompt caching is enabled.

### exam-0080

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** multiple-response / advanced  
**Current key:** `['B', 'C']`  
**Verdicts:** technical PARTIAL; objective PARTIAL; key FAIL; distractors FAIL; explanation FAIL.  

**Finding.** Option B is correct: strict tool use constrains tool input to the declared schema. Option C is also a true API fact in isolation, but disable_parallel_tool_use is a separate tool-call concurrency control, not a second statement about strict schema or authorization. It is configured inside tool_choice and means at most one call for auto, exactly one for any/tool. The question demands exactly two answers although only B addresses the stated requirement. The explanation incorrectly links disabling parallel calls to schema strictness.

**Required action.** Split into two items or make the scenario explicitly require both schema-constrained inputs and serialized tool invocation, then test the two controls separately and state their distinct configuration locations/semantics. Do not keep the existing two-answer key.

### exam-0081

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `A`  
**Verdicts:** technical PASS; objective PASS; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** The current Batch API documentation confirms a 50 percent discount on all usage compared with standard API prices. The correct answer is sound. The item substantially overlaps exam-0070 (same asynchronous/cost/discount concept) and exam-0078 (batch for non-urgent processing). Distractors are generic.

**Required action.** Retain one batch discount item only. Replace redundant items with a different current Batch API decision, or remove the redundancy. State the 50 percent saving precisely and qualify it as current published pricing.

### exam-0082

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `B`  
**Verdicts:** technical PASS; objective PASS; key PARTIAL; distractors FAIL; explanation PARTIAL.  

**Finding.** The listed stop_reason values are supported by the current Messages API documentation. But the stem asks which response FIELD is the primary signal, while the keyed option lists possible values without explicitly naming the field stop_reason. A careful candidate can infer it, but the answer does not meet the question exactly. Generic distractors make the item too easy.

**Required action.** Change the option to explicitly say: “The stop_reason field identifies values such as end_turn, max_tokens, stop_sequence, tool_use, pause_turn, refusal, and model_context_window_exceeded.” Add rationale distinguishing stop reasons from transport/API errors.

### exam-0083

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `C`  
**Verdicts:** technical PASS; objective PARTIAL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** The keyed usage-field formula is correct: total input tokens equal input_tokens + cache_creation_input_tokens + cache_read_input_tokens. This exact v1.2 stem is a cost-accounting question and is more naturally associated with Domain 5 Cost Diagnosis and Optimization than merely Messages API Mechanics, though it also reads API usage. Explanation omits that input_tokens covers only tokens after the last cache breakpoint. Importantly, this v1.2 record differs from the raw v2 upload’s exam-0083 stem, which asked about reducing a stable prefix but retained a usage-field answer; the v1.2 stem appears to have been changed to repair that mismatch.

**Required action.** Keep the v1.2 version, map primarily to Cost Diagnosis and Optimization (or explicitly justify Messages API response-usage mapping), state the summation formula, and explain the post-breakpoint meaning of input_tokens. Preserve the version history so the original mismatched stem is not reintroduced.

### exam-0084

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / advanced  
**Current key:** `D`  
**Verdicts:** technical PASS; objective PASS; key PASS; distractors FAIL; explanation PASS.  

**Finding.** message_stop is the terminal event for the complete streamed message; content_block_stop closes an individual content block. The keyed answer and the explanation’s distinction are correct. Distractors are generic and do not test the exact event-boundary misconception.

**Required action.** Retain the concept; use realistic event alternatives (content_block_stop, message_delta, message_start, ping) and ask which event closes the full message. Keep the explicit distinction in the rationale.

### exam-0085

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** multiple-response / advanced  
**Current key:** `['B', 'D']`  
**Verdicts:** technical PASS; objective PASS; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Both keyed statements are correct for client-executed tools: the assistant returns tool_use with operation and inputs, and the application executes it then sends tool_result back. However the response is keyed by a unique tool_use id and the tool_result must carry tool_use_id; it is sent in the next user message. The current explanation omits this matching requirement. Distractors are generic.

**Required action.** Retain, but specify the tool_use id, the matching tool_use_id on tool_result, and the next user-message placement. Use a realistic incorrect distractor that omits or mismatches the ID.

### exam-0086

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `A`  
**Verdicts:** technical PARTIAL; objective PASS; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** For the first-party Claude API, HTTP 413 is request_too_large; the Messages endpoint has a documented 128 MB request-size limit. The prompt does not explicitly say first-party Anthropic API, while third-party cloud platforms can have different request limits. The keyed answer is therefore correct only under an unstated platform assumption. Distractors are generic.

**Required action.** State “first-party Claude API” in the scenario, make the error `413 request_too_large`, and include the endpoint-specific limit only if relevant. Explain that provider-specific limits may differ.

### exam-0087

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `B`  
**Verdicts:** technical PARTIAL; objective PASS; key PARTIAL; distractors FAIL; explanation PARTIAL.  

**Finding.** The definition is correct: tool_choice={type: tool, name: ...} forces a named tool where that choice is supported. Current official API guidance also documents model families for which forced any/tool choices return 400; on those models, use auto and strict:true when schema validity is the aim. The prompt names no model, so the answer is overly universal. Distractors are generic.

**Required action.** Specify a compatible model/API context or ask candidates to evaluate model compatibility. Add a plausible constraint: on model families that reject forced tool choice, use auto plus strict:true for schema-constrained inputs; explain strict schema validation does not force a tool call.

### exam-0088

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / advanced  
**Current key:** `C`  
**Verdicts:** technical PARTIAL; objective PASS; key PARTIAL; distractors FAIL; explanation PARTIAL.  

**Finding.** Thinking content blocks can precede text blocks on supported configurations/models. But the stem asks for a capability configurable at the API level; the answer describes an output manifestation, not the request configuration. Thinking may be on by default for newer models and display may be omitted; configuration is model-dependent. Distractors are generic.

**Required action.** Ask for the request configuration instead (for example the supported `thinking` type and, for relevant models, effort or budget options). State the model context and distinguish configuration from whether readable thinking text appears in the response.

### exam-0089

**Current objective:** `messages-api-mechanics`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `D`  
**Verdicts:** technical PASS; objective PASS; key PARTIAL; distractors FAIL; explanation PARTIAL.  

**Finding.** The underlying fact is correct: the `max_tokens` stop reason indicates that the response reached its configured output-token limit. However the keyed option defines the max_tokens parameter instead of explicitly saying `stop_reason: "max_tokens"`. That makes the response less exact than the stem asks. Distractors are generic.

**Required action.** Rewrite the correct option to say `stop_reason` is `max_tokens` when the response reaches the configured output token limit. Explain that `max_tokens` is the request parameter and `stop_reason` is the returned field/value.

### exam-0090

**Current objective:** `configuration-sdlc`  
**Type / difficulty:** multiple-response / advanced  
**Current key:** `['C', 'D']`  
**Verdicts:** technical PASS; objective FAIL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Both keyed statements are broadly true: REST APIs use HTTP resources/methods and JSON is a common interchange format. But the question tests generic prerequisite knowledge, not a named December blueprint skill objective. The Configuration and SDLC Integration objective specifically concerns CLAUDE.md, settings.json, model/prompt versioning, plugin dependencies and CI/environment effects; the current item tests none of these. Distractors are obvious and unrelated.

**Required action.** Either move to a clearly labelled non-exam prerequisite knowledge section, or rewrite as a Claude-specific application-boundary/configuration scenario with a defensible objective mapping. Do not include in the scored mock pool as written.

### exam-0091

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `A`  
**Verdicts:** technical PASS; objective FAIL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Incremental changes can reduce blast radius, but this is a generic software-engineering maxim, not an Integration Resilience item as defined by the December guide. There is no failing/degraded integration code, trace, error class, streaming defect, retry/fallback decision or Files API ingestion issue to diagnose. Distractors are irrelevant.

**Required action.** Keep only as supplementary software-engineering advice if useful. For exam practice, replace it with a concrete defective integration snippet or error trace and a documented correction.

### exam-0092

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / advanced  
**Current key:** `B`  
**Verdicts:** technical PASS; objective PARTIAL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Reviewing prompt, model and tool changes is sensible, but the question is generic and does not test a specific Configuration and SDLC decision. A proper item should address model version pinning, prompt version control, environment-specific settings, plugin dependency changes or CI gates. The three distractors are generic.

**Required action.** Rewrite around a proposed production config change and ask which review/CI control prevents an unreviewed model or prompt version from reaching one environment.

### exam-0093

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `C`  
**Verdicts:** technical PASS; objective FAIL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Claude-generated code should be reviewed, but the question tests only a generic development practice. It does not measure an explicit December skill objective (the current Integration Resilience mapping is especially inaccurate). The distractors are obvious unrelated API statements.

**Required action.** Retain only as supplementary practice or replace with an exam-aligned Claude Code or SDLC scenario, such as a failing CI review for a generated change.

### exam-0094

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `D`  
**Verdicts:** technical PASS; objective PARTIAL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Typed schemas and API contracts are important, but the stem is generic and the current Integration Resilience mapping is not supported by the blueprint. The underlying concept could be made relevant to Tool Design and Response Shaping (tool input schema/response contract), Messages API Mechanics (strict tool use/structured output), or Application Boundary and Surface Behavior if it includes a concrete Claude integration. The current question does not discriminate among these objectives.

**Required action.** Choose one objective, introduce a specific Claude tool or Messages API payload, and ask for the correct schema/response-contract change. Map only to the objective actually tested.

### exam-0095

**Current objective:** `integration-resilience`  
**Type / difficulty:** multiple-response / advanced  
**Current key:** `['A', 'B']`  
**Verdicts:** technical PASS; objective FAIL; key FAIL; distractors FAIL; explanation FAIL.  

**Finding.** The small-refactor statement and REST API statement are each broadly true, but the REST statement does not answer a question about small-scale refactoring. The two-answer key therefore contains one nonresponsive selection. This is also generic software engineering rather than Integration Resilience. The explanation tries to justify the unrelated REST claim instead of explaining a second response to the stated scenario.

**Required action.** Do not retain as a multiple-response item. Either rewrite as a single-choice supplemental refactoring concept or replace with a blueprint-aligned integration defect scenario.

### exam-0096

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / advanced  
**Current key:** `A`  
**Verdicts:** technical PASS; objective PARTIAL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Reproducible builds/configurations are sound general practices, and pinning versions/versioning prompts are relevant to the Configuration and SDLC Integration objective. The current stem remains generic and does not specify a Claude config artifact, model ID, prompt version, plugin dependency or CI/environment effect. It is currently mapped to Integration Resilience, which does not fit.

**Required action.** Rewrite around a concrete CLAUDE.md/settings.json/model pin/prompt version/plugin dependency/CI example and ask what changes between development, staging and production.

### exam-0097

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `B`  
**Verdicts:** technical PASS; objective FAIL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Large-scale refactoring generally requires broader planning, but the item is a generic software-engineering fact. It does not present an integration failure or a named certification objective. The current Integration Resilience mapping is not justified.

**Required action.** Keep only as supplementary foundation content or replace with a concrete API integration regression across modules and ask for the documented defect correction.

### exam-0098

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `C`  
**Verdicts:** technical PASS; objective FAIL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Asynchronous I/O is a general programming fact. The item does not test Messages API batch behavior, streaming, timeouts, retry/fallback, or any concrete degraded integration. It is not sufficiently aligned to Integration Resilience. The distractors are unrelated and obvious.

**Required action.** Either move to non-exam programming foundations or write a specific async Messages API error/retry or batch-result handling scenario.

### exam-0099

**Current objective:** `integration-resilience`  
**Type / difficulty:** single-choice / intermediate  
**Current key:** `D`  
**Verdicts:** technical PASS; objective PARTIAL; key PASS; distractors FAIL; explanation PARTIAL.  

**Finding.** Dependency management is relevant when it concerns Claude SDKs, plugins and compatibility across environments, but the current item says only that dependencies should be managed. It does not test plugin dependency configuration, version pinning, lockfiles or CI integration. Current Integration Resilience mapping is wrong.

**Required action.** Rewrite around a Claude Code plugin or SDK dependency change and a lockfile/CI mismatch; ask which config/build correction preserves reproducibility.

### exam-0100

**Current objective:** `configuration-sdlc`  
**Type / difficulty:** multiple-response / advanced  
**Current key:** `['A', 'C']`  
**Verdicts:** technical PARTIAL; objective FAIL; key FAIL; distractors FAIL; explanation FAIL.  

**Finding.** Option A is a sound observability principle for distinguishing integration-layer faults from model-output faults. Option C (REST APIs use HTTP resources/methods) is also a generic true statement but does not answer an observability question; the multiple-response key includes this unrelated response. The current Configuration and SDLC mapping is wrong. The stem gives no actual trace/error/hook data to diagnose.

**Required action.** Rewrite as a Domain 4 Failure-Mode Diagnosis or Domain 2 Integration Resilience scenario using a concrete trace (for example 401/429/529, incomplete streaming event sequence, or Files API 413) and ask what evidence identifies the failing layer and correction.

## 5. Cross-question patterns

### 5.1 Messages API items (exam-0076–exam-0089)

The core technical area is correctly selected for most of this group. The official docs support image content blocks; SSE streaming and the message_stop terminal event; asynchronous Message Batches and a 50% discount; usage accounting; tool_use/tool_result round trips; the 413 request_too_large response for first-party endpoints; stop_reason values; and thinking blocks/configuration. However, several questions still fail exact exam-item quality because the option does not answer the precise stem or omits an API boundary/model qualifier.

Key evidence:

- Vision: image input is sent as an `image` content block; Files API image/PDF support has separate model-support conditions. [https://platform.claude.com/docs/en/build-with-claude/vision]
- Streaming: Messages API streaming uses SSE; the stream includes message_start, content block events, message_delta and message_stop. [https://platform.claude.com/docs/en/build-with-claude/streaming]
- Batch: the Batch API accepts asynchronous collections and has a 50 percent usage discount. [https://platform.claude.com/docs/en/build-with-claude/batch-processing]
- Usage: total input tokens equal `input_tokens + cache_creation_input_tokens + cache_read_input_tokens`; `input_tokens` covers tokens after the last cache breakpoint. [https://platform.claude.com/docs/en/build-with-claude/prompt-caching]
- Tool loop: a client tool produces `tool_use`, the application executes it and returns `tool_result` with the matching `tool_use_id`. [https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works]
- Tool choice: `tool_choice: {type: tool, name: ...}` forces a named tool where supported; some current model families reject `any`/`tool` choices. [https://platform.claude.com/docs/en/claude_api_primer]
- Thinking: thinking configuration and returned thinking blocks are model-dependent; configuration is distinct from whether readable thinking text is shown. [https://platform.claude.com/docs/en/build-with-claude/thinking]
- Errors: first-party Claude API uses 413 `request_too_large`; Messages API request limit is 128 MB. Other providers may set different limits. [https://platform.claude.com/docs/en/api/errors]
- Stop reasons: `stop_reason` reports `end_turn`, `max_tokens`, `stop_sequence`, `tool_use`, `pause_turn`, `refusal`, or `model_context_window_exceeded`. [https://platform.claude.com/docs/en/api/messages/create]

### 5.2 Batch processing repetition

exam-0078 repeats the same high-volume, non-urgent Batch API selection tested by exam-0071. exam-0081 repeats the Batch API cost/async tradeoff tested in exam-0070 and overlaps exam-0078. This is not exact duplicate wording, but it overweights one narrow fact cluster while other Messages API behaviours remain underrepresented. Keep one basic batch-selection item and redesign redundant slots around distinct current batch mechanics.

### 5.3 Generic software-engineering questions (exam-0090–exam-0100)

These 11 items are largely textbook statements about REST, JSON, incremental change, code review, refactoring, reproducibility, asynchronous I/O, dependencies and observability. The technical statements are often broadly true, but they are not sufficient certification items under the December blueprint. Specifically:

- **Configuration and SDLC Integration** is not a generic software engineering domain. It tests CLAUDE.md, settings.json, model version pinning, prompt versioning, plugin dependencies, CI integration and environment effects.
- **Integration Resilience** is not general agile/change-management advice. It requires diagnosing a failed/degraded Claude integration using code or error output and selecting an API-semantics-consistent correction.
- **Failure-Mode Diagnosis** asks the learner to distinguish integration-layer faults from model-output faults using a trace or reproduction and select a cause-appropriate recovery.
- The guide lists REST APIs and JSON among expected candidate foundations, but that does not make generic REST/JSON recall an adequate standalone blueprint objective.

As written, 90, 91, 93, 95 and 97–98 should not be in the timed exam pool. Questions 92, 94, 96 and 99 may be salvageable only after they are rebuilt around a concrete configuration, schema or CI scenario and assigned to a single objective. Question 100 requires a new failure trace and a one-to-one answer key.

### 5.4 Distractor and explanation standard

All 25 items fail distractor quality in this pass. Most wrong choices recycle obviously unrelated lines such as “treat API integration failures as prompt-quality problems”, “ignore stop_reason”, or “use synchronous requests for latency-tolerant high-volume work”. Those alternatives are too easy to eliminate without knowing the correct behaviour. Multi-response items 80, 95 and 100 additionally include choices that are true facts but do not answer the prompt. This is an answer-key design defect, not just a weak distractor.

Explanations are overwhelmingly templated. They repeat the keyed statement and a short generality, then label all remaining choices incorrect without explaining the tempting technical error. Only exam-0084 clearly explains the specific event-boundary misconception. Explanations must identify the relevant API field/event/config, state the scope/condition, and explain why plausible alternatives fail in this scenario.

## 6. Source lineage and record-version note

The review was performed against the v1.2 full collection because that is the current import candidate. The raw v2 upload was consulted to check lineage. At least exam-0083 differs: raw v2 used a stable-prefix caching stem while the answer discussed token-usage fields; v1.2 changes the stem to a cost-analyst usage-field question, making the keyed answer coherent. Preserve that change and ensure the question-level provenance identifies the exact source/version. The current v1.2 question object does not carry its own `source`/`sourceRefs` property; its evidence relies on the separate tracker/source catalogue. Keep this linkage explicit at import and review time.

## 7. Release decision

- E04 first pass: complete (25/25).
- Questions corrected in collection: 0.
- Questions promoted: 0.
- Questions mock eligible: 0.
- All 25 retain `current_review_status=legacy-provisional` and `current_mock_eligible=false`.
- E01/E02 independent verification remains a separate queue; E04 first-pass results do not close it.

### Next work

1. First-pass E05: next prescribed queue, `exam-0101`–`exam-0125` (unless the user changes the sequence).
2. Rework E04 items using the dispositions above; preserve IDs only where the question concept remains materially the same, otherwise create a replacement ID with lineage.
3. Blindly verify every revised E04 item against the exact official technical source and the December objective before promotion.
4. Continue independent verification beyond E01/E02 as a separate scheduled gate.

## 8. Official source references

All technical sources used in this audit are first-party Anthropic/Claude documentation or the authoritative exam guide:
- guide: https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
- vision: https://platform.claude.com/docs/en/build-with-claude/vision
- streaming: https://platform.claude.com/docs/en/build-with-claude/streaming
- batch: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- messages: https://platform.claude.com/docs/en/build-with-claude/working-with-messages
- api-create: https://platform.claude.com/docs/en/api/messages/create
- caching: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- tool-use: https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works
- tool-choice: https://platform.claude.com/docs/en/claude_api_primer
- thinking: https://platform.claude.com/docs/en/build-with-claude/thinking
- errors: https://platform.claude.com/docs/en/api/errors

---
No source question JSON or application code was modified by this first-pass review.
