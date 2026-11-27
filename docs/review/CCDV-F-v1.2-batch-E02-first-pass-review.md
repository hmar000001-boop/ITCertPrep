# CCDV-F v1.2 provisional question review — E02 first pass

**Review date:** 2026-11-27  
**Target blueprint:** Claude Certified Developer – Foundations (CCDV-F), Exam Guide v1.1, effective 2026-12-07  
**Batch:** E02 — `exam-0026` through `exam-0050` (25 exam-practice records)  
**Review phase:** First-pass, source-first review  
**Reviewer:** AI first-pass; independent verification is still required  
**Collection mutation:** None. The original JSON question records remain unchanged.

## 1. Scope and method

Each question was inspected individually for:

1. factual correctness against current official Anthropic documentation;
2. alignment to one of the December guide's exact skill objectives;
3. correctness and completeness of every keyed response;
4. distractor plausibility and whether distractors test the intended distinction;
5. explanation quality and whether it teaches the decision rather than repeats the key;
6. duplicates or overlap with earlier items;
7. exam-format compliance, including explicit response count; and
8. source relevance and freshness.

The December guide is authoritative for the blueprint, not for claims about detailed SDK/API behaviour unless it explicitly states those claims. Current official docs and Cookbook pages are used for technical behaviour. A source URL alone does not validate the item: the reviewer must identify the specific behaviour the source supports.

This report records a first-pass assessment, not release approval. A separate reviewer must independently read the cited source and solve each item before any question can be promoted. The same reviewer re-reading their own verdict is not an independent pass.

## 2. Executive result

| Finding | Count |
|---|---:|
| Questions reviewed in E02 | 25 |
| Clear core concept and key, but still needs explanation/distractor/source cleanup | 7 |
| Requires substantive rewrite, re-mapping, or clearer scope | 10 |
| Incorrect attribution, incorrect key, incomplete key, or duplicate requiring retirement/adjudication | 8 |
| Questions promoted to mock pool | **0** |
| Questions edited in the live JSON | **0** |

The strongest findings are:

- `exam-0031` is materially wrong: `allowed_tools` does **not** make every unlisted tool unavailable. It adds allow/auto-approval rules; other tools remain available and are evaluated by the permission mode. `disallowed_tools` removes a tool definition or matching calls. This is a release-blocking answer-key/content defect.
- `exam-0032`, `exam-0033`, and `exam-0034` incorrectly attribute named frameworks (PydanticAI, Strands, LangGraph) to the December exam guide. The current guide does not name those frameworks in its Domain 1 objectives. These items should be retired or fully repurposed; changing only their citations would not fix the false attribution.
- `exam-0028`/`exam-0029` duplicate the same Agent SDK spend-budget fact. The explanation that the budget is a hard cap is too absolute: the official Cookbook says the run ends with a terminal budget error after spend has already exceeded the configured budget, so a cycle can end over cap.
- Several items are assigned to the wrong official skill. The Messages API tool loop and parallel-call mechanics belong under Domain 2, Messages API Mechanics, not Domain 1 Agent Pattern Diagnosis. Tool-set design belongs under Domain 8, Tool Design and Response Shaping. Context bloat belongs under Domain 6, Context Management for Long-Running Sessions.
- Several multiple-response questions have one keyed answer that does not answer the stated scenario (`exam-0040`, `exam-0045`, `exam-0050`).

## 3. Item-by-item findings

### `exam-0026` — Dynamic workflow parallel barrier

**Current key:** A. **Technical truth:** supported. The official Dynamic Workflows Cookbook describes the `parallel([...])` primitive as running agents concurrently and waiting for all of them before continuing (a barrier). Each child agent starts with a clean context and sees its assigned prompt.

**Objective alignment:** misplaced. This is a decision about orchestrator/decomposition and dynamic workflow selection, so it aligns more directly with Domain 1 **Architecture and Runtime Selection** than **Agent SDK Construction and Hooks**. It is not a hook or agent-definition correction item.

**Quality:** the distractors are recycled and obviously unrelated. “A workflow parallel primitive” is vague; the question should name the documented `parallel([...])` primitive and describe the returned results/barrier. Explanation should distinguish script-level fan-out/barrier from sequential delegation and disclose the token/cost trade-off of multiple subagents.

**Disposition:** `REMAP_AND_REWRITE`; retain the concept after revision. Replace the legacy source reference with the current official Cookbook URL.

### `exam-0027` — Post-tool audit hook

**Current key:** B. **Technical truth:** correct. The current Agent SDK hook table identifies `PostToolUse` as firing on a tool execution result and gives logging file changes to an audit trail as an example. `PreToolUse` occurs before execution and can block/modify; `PostToolUseFailure` is the failure event.

**Objective alignment:** correct for Domain 1 **Agent SDK Construction and Hooks** and relevant to Domain 7 **Deterministic Guardrails and Least Privilege** if the scenario is explicitly about a security control. Keep one primary objective; do not duplicate the item in both domains.

**Quality:** the key is sound, but the three recycled distractors do not test event timing or hook selection. Improve the distractors to contrast `PreToolUse`, `PostToolUse`, and `PostToolUseFailure`; explain that a post-use audit is after the action has completed and cannot prevent that already-completed action.

**Disposition:** `KEEP_CONCEPT_REWRITE_DISTRACTORS_AND_EXPLANATION`; replace the cookbook source with the current Agent SDK Hooks reference.

### `exam-0028` — Agent SDK maximum spend budget

**Current key:** C. **Technical truth:** the core claim is supported: Agent SDK `max_budget_usd` bounds an agentic run, and exceeding it produces a terminal `error_max_budget_usd` result.

**Accuracy caveat:** the current explanation calls the limit a “hard economic boundary.” That is materially over-absolute. The official Cookbook says the run stops once spend has already exceeded the budget, so a cycle can end over the configured cap. The question must not imply a strict never-exceed ceiling.

**Objective alignment:** Domain 1 construction/runtime is defensible if tied to an Agent SDK option; otherwise the new Domain 5 **Cost Diagnosis and Optimization** objective may be more appropriate for a cost-management scenario. Keep a single primary objective.

**Disposition:** `REWRITE_TO_STATE_TERMINAL_BUDGET_ERROR_AND_OVERSHOOT_CAVEAT`; do not retain “hard cap” phrasing. Cite the current official Agent SDK recipe/docs.

### `exam-0029` — Repeated Agent SDK spend budget

**Current key:** D. **Technical truth:** same core behaviour as `exam-0028`, with the same overshoot caveat. Its prompt and answer test essentially the same fact.

**Duplicate review:** near-duplicate with `exam-0028`; randomizing words and distractors does not create a distinct competency. If retained, it must test a genuinely different documented budget mechanism (for example, Managed Agents session budget semantics) and explicitly distinguish it from Agent SDK `max_budget_usd`. Otherwise retire it.

**Disposition:** `RETIRE_DUPLICATE_OR_REBUILD_AS_DISTINCT_MANAGED_AGENTS_SCENARIO`. No current item should be promoted.

### `exam-0030` — Agent SDK orchestration and PreToolUse

**Current key:** C and D. **Technical truth:** D is correct: `PreToolUse` runs before a tool executes and can block or modify the call. C is broadly true as a product-level description, but the stem bundles too many capabilities (tools, subagents, hooks, workflow behaviour) and C does not define a single testable SDK contract.

**Objective alignment:** Domain 1 **Agent SDK Construction and Hooks** is appropriate.

**Quality:** the selected options are individually plausible but not a clean two-part answer to a concrete operational problem. Rewrite with a specific scenario: the Agent SDK owns the execution loop and a PreToolUse hook deterministically denies a dangerous operation. Use options that test two distinct facts rather than one broad product claim plus a hook fact.

**Disposition:** `REWRITE_SCENARIO_AND_TWO_DISTINCT_KEYED_FACTS`.

### `exam-0031` — `allowed_tools` as an exclusive allowlist

**Current key:** A. **Technical truth:** incorrect. The current Agent SDK permissions documentation explicitly states that tools not listed in `allowed_tools` remain available; calls needing approval fall through to the permission mode. `allowed_tools` adds allow rules/auto-approval. `disallowed_tools` removes a tool definition. The docs also explain that `allowed_tools` does not constrain `bypassPermissions`.

**Answer-key verdict:** the keyed statement directly contradicts current official documentation. This is a **critical** defect because it teaches a false security boundary.

**Objective alignment:** Domain 1 Agent SDK Construction and Hooks or Domain 7 Deterministic Guardrails and Least Privilege; choose Domain 7 if rewritten as a security/least-privilege scenario, or Domain 1 if specifically testing SDK permission configuration.

**Required correction:** distinguish tool existence/availability, auto-approval, permission mode, and explicit denial. A safe locked-down pattern must use the correct tool surface/deny mechanism and permission mode; `allowed_tools` alone is not an exclusive allowlist.

**Disposition:** `CRITICAL_REWRITE_AND_CORRECT_ANSWER`; block promotion.

### `exam-0032` — PydanticAI allegedly named in the guide

**Current key:** B. **Technical truth:** the sentence about the named framework is false as an attribution to the December guide. The guide's Domain 1 objective describes evaluating orchestrators and subagent decomposition but does not name PydanticAI.

**Quality:** this is recall of a framework brand name, not a scenario-based application of the stated objective. The remaining options are implausible boilerplate distractors.

**Disposition:** `RETIRE_FALSE_GUIDE_ATTRIBUTION`; replace with a blueprint-grounded architecture/runtime selection scenario. Do not merely replace the source URL while keeping the attribution.

### `exam-0033` — Strands/LangGraph/PydanticAI allegedly named in guide

**Current key:** C. **Technical truth:** false attribution. The December guide does not list these three frameworks in the cited Domain 1 objective. The item also conflicts with `exam-0032`/`exam-0034` by repeatedly testing framework name recognition.

**Quality:** not scenario-based in the sense shown by the official sample questions; it asks which vendor names appear in a supposed guide list.

**Disposition:** `RETIRE_FALSE_GUIDE_ATTRIBUTION_AND_DUPLICATE_FAMILY`.

### `exam-0034` — Strands allegedly named in guide

**Current key:** D. **Technical truth:** false attribution for the same reason as `exam-0032`/`exam-0033`. The guide says to choose an orchestrator and subagent decomposition, but does not prescribe or enumerate these framework names.

**Quality:** near-duplicate and pure name recognition; no meaningful trade-off or diagnosis.

**Disposition:** `RETIRE_FALSE_GUIDE_ATTRIBUTION_AND_DUPLICATE_FAMILY`.

### `exam-0035` — Client tool-use loop

**Current key:** A and B. **Technical truth:** both are correct. A response with `stop_reason: "tool_use"` includes one or more `tool_use` blocks; the client runs each requested tool, preserves the assistant content in the next request, sends matching `tool_result` blocks, and continues the interaction.

**Objective alignment:** currently Domain 1 Agent Pattern Diagnosis, but the item tests Messages API tool execution mechanics and should be moved to Domain 2 **Messages API Mechanics**. Domain 1's pattern-diagnosis objective can instead test a broken loop trace and identify the missing termination/continuation logic.

**Quality:** A and B overlap (one is a condition, the other a general restatement). Retain only if revised to assess a concrete tool-use sequence or distinguish `tool_use` from non-tool terminal reasons. Improve distractors; current alternatives are not credible.

**Disposition:** `REMAP_DOMAIN_2_AND_REWRITE_AS_TRACE_SEQUENCE`.

### `exam-0036` — Tool-set curation and response context

**Current key:** A. **Technical truth:** broadly supported, but the question's “more tools add ambiguity/context cost” wording conflates two separate recommendations. Current official tool-definition guidance says consolidating related operations into fewer tools can reduce selection ambiguity and recommends high-signal responses because bloated tool results waste context. It also stresses detailed tool descriptions.

**Objective alignment:** incorrect under Domain 1 Agent Pattern Diagnosis. Primary mapping should be Domain 8 **Tool Design and Response Shaping**.

**Quality:** rewrite as a concrete function/tool design decision. Ask about consolidating related operations, writing descriptions for when a tool should/should not be used, or returning only the fields needed for the next reasoning step. Do not assert that simply giving Claude more tools always has a measurable cost without a precise source/context.

**Disposition:** `REMAP_DOMAIN_8_AND_REWRITE`; replace legacy overview source with current Define Tools documentation.

### `exam-0037` — Multiple tool-use blocks in one Messages API response

**Current key:** B. **Technical truth:** correct. Claude can return multiple `tool_use` blocks in one assistant turn when parallel tool use is available. The application chooses whether to execute independent calls in parallel or sequentially, considering side effects/order dependencies; parallel tool use can be disabled in `tool_choice`.

**Objective alignment:** wrong in Domain 1 Agent Pattern Diagnosis; this is Domain 2 **Messages API Mechanics**.

**Quality:** scenario is usable, but distractors are boilerplate. Rewrite with independent read-only calls versus side-effecting/ordered calls and ask what the API may return or how the application should execute the returned calls.

**Disposition:** `REMAP_DOMAIN_2_AND_REWRITE_DISTRACTORS`.

### `exam-0038` — Natural termination of a client tool loop

**Current key:** C. **Technical truth:** correct: a non-tool terminal stop such as `end_turn` means the model has not requested another client tool call for that turn. The application must inspect the stop reason, not assume every response needs another tool call.

**Objective alignment:** Domain 1 Agent Pattern Diagnosis is defensible if presented as diagnosing an incorrectly continuing loop. It also touches Domain 2 Messages API Mechanics; use one primary objective and scenario that reflects it.

**Duplicate review:** overlaps strongly with `exam-0041`, which asks the same `end_turn` question more directly. Keep one version; the more diagnostic scenario in `exam-0038` is the better candidate if strengthened.

**Disposition:** `KEEP_ONE_OF_DUPLICATE_FAMILY_REWRITE_AS_TRACE_DIAGNOSIS`; prefer retaining #0038 and retire/rebuild #0041.

### `exam-0039` — Context bloat from tool results

**Current key:** D. **Technical truth:** correct in principle. The official context-window guide warns that more context is not automatically better and that accuracy/recall can degrade as token count grows (“context rot”). Context editing supports selectively clearing older tool interactions.

**Objective alignment:** wrong in Domain 1 Agent Pattern Diagnosis as currently stated. Map to Domain 6 **Context Management for Long-Running Sessions**.

**Quality:** prompt and key only state a broad problem; the item needs to ask which corrective action fits a trace/context condition (tool-result pruning, context editing, compaction, subagent isolation, or fresh session). Explanation should explain the trade-off and avoid implying that all historical results should always be deleted.

**Disposition:** `REMAP_DOMAIN_6_AND_REWRITE_AS_REMEDIATION_SCENARIO`.

### `exam-0040` — Subagents, specialisation and context-window management

**Current key:** A and C. **Technical truth:** A is broadly true: subagents can support specialisation, isolation and parallel work. C may be true as a separate general statement about tool-heavy context growth, but it does not answer the stated subagent-pattern question.

**Answer-key verdict:** the multi-response key is not adequately supported by the stem. The question asks about the subagent pattern, while the second correct answer concerns a separate context-window concern.

**Objective alignment:** Domain 1 Agent Pattern Diagnosis is appropriate if the prompt asks the reader to diagnose missing subagent isolation or context management from a trace.

**Disposition:** `MULTI_RESPONSE_KEY_MISMATCH_REWRITE_OR_CONVERT_TO_SINGLE_CHOICE`; the existing two-answer key must not remain.

### `exam-0041` — `end_turn` ends the client tool loop

**Current key:** A. **Technical truth:** correct, but it is a near-duplicate of `exam-0038`. The item tests the same stop-reason recognition with an even simpler stem.

**Quality:** too elementary as a separate advanced exam item, and distractors are recycled. Keep only one item in this duplicate family.

**Disposition:** `RETIRE_DUPLICATE_PREFER_EXAM_0038` (subject to the #0038 revision).

### `exam-0042` — What to do after `stop_reason: tool_use`

**Current key:** B. **Technical truth:** directionally correct but incomplete for the question “What should the application do next?” The immediate client-side handling is: execute every `tool_use` block using its input; preserve the assistant response content unchanged in the following request; send a corresponding `tool_result` for each block using the matching `tool_use_id`; then request the model continuation with the tools. The keyed statement only says to continue a tool loop.

**Objective alignment:** this is Domain 2 **Messages API Mechanics**, not Domain 1 Agent Pattern Diagnosis.

**Disposition:** `REMAP_DOMAIN_2_AND_REWRITE_KEY_TO_FULL_NEXT_STEP`; block promotion until the exact tool-result contract is tested.

### `exam-0043` — Bounded, relevant memory

**Current key:** C. **Technical truth:** does not answer the question. The prompt asks how to prevent memory from becoming uncontrolled context growth; the keyed answer only asserts that the guide includes memory as an agent pattern. The question does not test the actual design behaviour.

**Current official technical evidence:** the Memory tool stores information in application-controlled files across conversations and supports just-in-time retrieval; it does not require loading all memory content into every active context. This is a better target fact than the existing generic claim.

**Objective alignment:** Domain 1 Agent Pattern Diagnosis can be appropriate where a trace indicates missing persistent memory or indiscriminate memory loading; Domain 6 is appropriate if the question focuses on active context management. Pick based on the revised scenario.

**Disposition:** `REWRITE_PROMPT_AND_KEY_AS_JIT_MEMORY_RETRIEVAL`; explanation should include application-owned storage and bounded/on-demand retrieval.

### `exam-0044` — Disabling parallel tool use

**Current key:** D. **Technical truth:** correct with a scope caveat. `disable_parallel_tool_use: true` belongs inside `tool_choice`. With `tool_choice` type `auto`, it limits Claude to at most one tool call in each response. It does not by itself define a complete multi-step business workflow or guarantee global ordering across future model turns.

**Objective alignment:** Domain 2 **Messages API Mechanics**, not Domain 1 Agent Pattern Diagnosis.

**Quality:** revise the stem so the requirement is specifically “at most one tool call in each response,” not a guarantee that all operations are globally sequenced. Replace the legacy API-primer source with current Parallel Tool Use documentation.

**Disposition:** `REMAP_DOMAIN_2_AND_CLARIFY_PER_RESPONSE_SCOPE`.

### `exam-0045` — Parallelism trade-off and orchestration cost

**Current key:** A and D. **Technical truth:** A is supported: subagents/workflows can consume substantially more tokens than a single agent. D (code-defined workflows improve repeatability/enforceability) is true in isolation but unrelated to the stem's stated cost/parallelism trade-off.

**Answer-key verdict:** the second keyed response is not a valid answer to the question. The current two-response key fails.

**Possible correction:** retain A and write a distinct second option about parallelising independent operations to reduce latency while increasing concurrent tool/model usage; cite current Parallel Tool Use docs. Avoid making a universal claim about exact spend without a workload/model context.

**Disposition:** `MULTI_RESPONSE_KEY_MISMATCH_REWRITE`.

### `exam-0046` — Clean-context subagent isolation

**Current key:** A. **Technical truth:** supported specifically for the Agent SDK Dynamic Workflow `agent()` primitive: each subagent starts with a clean context and sees only the prompt given to it; the configured tool allowlist applies. This should not be generalised without qualification to every possible orchestration framework or custom subagent implementation.

**Objective alignment:** Domain 1 **Agent Pattern Diagnosis** is appropriate; the guide explicitly gives subagent isolation as an example pattern to diagnose.

**Quality:** the scenario is useful, but name the Dynamic Workflow subagent primitive in the prompt or narrow the statement to the documented implementation. The explanation should include the scope limitation and acknowledge that the workflow uses additional tokens.

**Disposition:** `KEEP_CONCEPT_NARROW_SCOPE_AND_IMPROVE_EXPLANATION`; replace legacy URL with the current Dynamic Workflows Cookbook page.

### `exam-0047` — General memory pattern

**Current key:** B. **Technical truth:** broadly correct but too generic to establish the operational design knowledge expected from the objective. It overlaps with `exam-0043` and has no distinct scenario or retrieval/storage detail.

**Quality:** convert to an applied question about continuing a project across sessions with application-owned memory files and just-in-time reads, or retire it if #0043 is rewritten to cover the same learning objective.

**Disposition:** `REWRITE_AS_DISTINCT_CROSS_SESSION_MEMORY_SCENARIO_OR_RETIRE_DUPLICATE`.

### `exam-0048` — Infrastructure requirements

**Current key:** C. **Technical truth:** the definition is reasonable as general systems-engineering terminology, but it is not a useful application of a December CCDV-F skill objective as presented.

**Objective alignment:** wrong under Domain 2 Messages API Mechanics. The stem is about infrastructure/deployment constraints. Domain 1 **Architecture and Runtime Selection** explicitly includes business requirements, error tolerance, audit constraints and choosing self-hosted harness versus managed sandboxed runtime.

**Quality:** rewrite as a concrete scenario involving a binding audit/data-residency/security requirement and ask which execution environment or architecture fits. Otherwise retire it as generic non-blueprint material.

**Disposition:** `REMAP_DOMAIN_1_AND_REWRITE_AS_RUNTIME_SELECTION_SCENARIO`.

### `exam-0049` — Throughput requirement

**Current key:** D. **Technical truth:** the definition is broadly correct, but the item only asks for a definition. The official Domain 2 objective explicitly includes choosing between realtime and batch processing.

**Objective alignment:** Domain 2 Messages API Mechanics is a defensible home only after the stem is rewritten to apply throughput and latency requirements to Messages API request handling.

**Quality:** a high-volume workload that tolerates delayed results is a practical Message Batches API scenario. The explanation should compare asynchronous batch handling with synchronous real-time requests, without treating batch as appropriate where immediate response is required.

**Disposition:** `KEEP_OBJECTIVE_REWRITE_AS_REALTIME_VS_BATCH_SCENARIO`; replace generic guide-only citation with current Batch Processing docs.

### `exam-0050` — Cost constraint and functional requirements

**Current key:** B and C. **Technical truth:** B (cost is a legitimate solution constraint) is relevant. C (functional requirements describe what the system must do) is true generally, but it does not answer a question whose stem is specifically about a cost constraint. The two-answer key is therefore not justified by the scenario.

**Objective alignment:** better placed in Domain 1 **Architecture and Runtime Selection** if testing requirement trade-offs, or Domain 5 **Cost Diagnosis and Optimization** if the revised scenario requires selecting concrete cost controls. The current abstract item is too generic to decide.

**Disposition:** `MULTI_RESPONSE_KEY_MISMATCH_REWRITE_AS_COST_DECISION_OR_SINGLE_CHOICE`; use concrete levers such as caching, batching, model tier or token budget and key only the choices directly required by the scenario.

## 4. Duplicate and overlap families found in E02

| Family | Records | Action |
|---|---|---|
| Agent SDK spend limit | `exam-0028`, `exam-0029` | Keep one; rewrite the other only if it tests a distinct Managed Agents budget behaviour with its own current official source. |
| Framework names allegedly in the exam guide | `exam-0032`, `exam-0033`, `exam-0034` | Retire/replace the entire family; the attribution to the guide is false. |
| Natural client-loop termination on `end_turn` | `exam-0038`, `exam-0041` | Keep the more diagnostic item and retire/rebuild the simpler duplicate. |
| Memory pattern | `exam-0043`, `exam-0047` | Rewrite into distinct persistent-store/JIT retrieval scenarios or merge and retire one. |
| Tool-use continuation | `exam-0035`, `exam-0042` | Separate general loop condition from the concrete client `tool_use` → execute → matching `tool_result` sequence. |

## 5. Official evidence used

### December exam blueprint

- [Claude Certified Developer – Foundations Exam Guide v1.1, effective December 7, 2026](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf)
  - Domain 1: Architecture and Runtime Selection; Agent SDK Construction and Hooks; Agent Pattern Diagnosis.
  - Domain 2: Messages API Mechanics, including tool use, stop reasons, and real-time versus batch processing.
  - Domain 6: Context Management for Long-Running Sessions.
  - Domain 8: Tool Design and Response Shaping.
  - Exam format: scenario-based multiple-choice; every item states how many responses to select.

### Current technical references

- [Agent SDK permissions](https://code.claude.com/docs/en/agent-sdk/permissions) — `allowed_tools` adds allow rules; unlisted tools remain available and are evaluated by permission mode; `disallowed_tools` removes tools/matching calls; `bypassPermissions` is a separate concern.
- [Agent SDK hooks](https://code.claude.com/docs/en/agent-sdk/hooks) — `PreToolUse`, `PostToolUse`, `PostToolUseFailure` event timing and examples including audit logging.
- [Claude Agent SDK dynamic workflows Cookbook](https://platform.claude.com/cookbook/claude-agent-sdk-08-dynamic-workflows) — `parallel([...])` barrier, clean-context subagents, assigned prompts, configured tool allowlist and increased token usage.
- [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) — client-side `tool_use` processing, preserve assistant content, execute the requested tool(s), return matching `tool_result` block(s), continue the request.
- [Parallel tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use) — multiple tool-use blocks and `tool_choice.disable_parallel_tool_use` behaviour. With `auto`, this means at most one tool call per response.
- [Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool) — application-owned persistent memory files and just-in-time retrieval across conversations.
- [Agent SDK scheduled repository reviewer Cookbook](https://platform.claude.com/cookbook/claude-agent-sdk-scheduled-repository-reviewer-scheduled-repository-reviewer) — `max_turns`, `max_budget_usd`, terminal budget error and the possibility that spend ends over the configured budget.
- [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools) — detailed descriptions, fewer consolidated related tools to reduce selection ambiguity, high-signal response shaping and avoiding bloated tool results.
- [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows) — more context is not automatically better; accuracy and recall can degrade as token count grows.
- [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing) — clearing older tool interactions under configured context-management policies.
- [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) — asynchronous processing for large request volumes when immediate responses are not required.

## 6. Batch outcome

- E02 first-pass complete: 25/25.
- Unique first-pass reviewed IDs across P00, E01 and E02: 60 (P00 and E01 both include `exam-0010`).
- Provisional records remaining without a first pass: 1,159.
- Independent verification completed: 0.
- Mock-eligible promotions from this review: 0.
- Live collection content modified: no.

All E02 questions remain `legacy-provisional`, `mockEligible=false`, and `independent_verification=PENDING` pending blind verification and any staged correction.
