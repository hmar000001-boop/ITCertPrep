# CCDV-F v1.2 — E03 First-Pass Review and E01/E02 Independent Verification

**Review date:** 2026-11-27  
**Target blueprint:** Claude Certified Developer – Foundations Exam Guide v1.1, effective 2026-12-07  
**Scope:** E03 (`exam-0051`–`exam-0075`) first-pass review; independent blind verification of E01/E02 (`exam-0001`–`exam-0050`).

## Executive decision

- **None of the 75 questions is promoted into the timed mock-exam pool by this review.** Their `mockEligible` flag remains `false` and `reviewStatus` remains provisional.
- E03 has **25/25 items requiring revision or replacement**. Its opening cluster contains generic requirements and SDLC questions wrongly filed under Messages API Mechanics / Configuration and SDLC Integration.
- Independent E01/E02 verification finds supported core concepts in many items, but every item still needs changes to stems, distractors, explanation, source precision, objective mapping, duplication or key integrity before exam eligibility.
- Three explicit false attributions are confirmed in E02: `exam-0032`–`exam-0034` claim the December guide names PydanticAI, Strands or LangGraph. Searches of the official guide PDF returned no matches for those names.
- The review is against the **December 7 guide only**. November 2026 weighting is not used.

## Review method and release gate

Each item was evaluated against the raw v1.2 JSON and the current official source named or needed by its claim. The independent E01/E02 pass was performed from the raw question/option/key/explanation records before consulting the earlier batch verdicts.

Each question is assessed on five required dimensions:

1. **Technical truth:** is every factual claim correct, current and appropriately qualified?
2. **Exact answer key:** does every selected answer answer this stem, and are all required answers included?
3. **Distractors:** are the alternatives plausible, mutually distinguishable and wrong for substantive reasons rather than obviously irrelevant?
4. **Explanation:** does it teach why the answer works and why the tempting alternative fails?
5. **Objective mapping:** does the item measure one of the December guide's named skills at the expected level?

**Promotion rule:** all five dimensions must pass. A generally true statement is not sufficient if it is unrelated to the scenario, attributed to the wrong product, mapped to the wrong objective, or paired with an unsupported second answer. A question also remains excluded if it is a duplicate or only a recall definition unsuitable for Exam Practice.

## Blueprint evidence used

The December guide says its listed skills are the competencies against which exam items are written. The eight weights are 17/20/8/10/12/15/8/10. The review uses the guide's detailed objective statements, not the old collection's legacy section names.

| Domain / skill | What the guide actually asks candidates to do | Relevance to this review |
|---|---|---|
| D1 Architecture and Runtime Selection | Select workflow vs agentic architecture based on business requirements, error tolerance and audit constraints; choose orchestrator/subagent decomposition and self-hosted harness vs managed sandbox. | E01/E02 architecture, delegation, hosting questions. |
| D1 Agent SDK Construction and Hooks | Build/correct Agent SDK definitions, custom loops/harnesses and hook configurations so actions execute deterministically. | E01/E02 hooks, tool permission and run-budget items. |
| D1 Agent Pattern Diagnosis | Diagnose misbehaving-agent traces, including tool-loop termination, subagent isolation, memory and context-window management. | E02 loop, subagent and memory questions. |
| D2 Messages API Mechanics | Apply message structure, tool use, streaming, vision, thinking, prompt caching, structured output, stop reasons and realtime-vs-batch. | E03 API items 0068–0075, E02 0037/0044. |
| D2 Configuration and SDLC Integration | Interpret CLAUDE.md, settings.json, model pinning, prompt versioning, plugin dependencies, CI and environment-specific changes. | E03 0059–0067 do not test this skill as written. |
| D5 Cost Diagnosis and Optimization | Analyze usage/cost data and choose prompt caching, batch processing or token budgets. | E01/E02 budget/cost and E03 0051/0070/0071/0073. |
| D6 Context Management for Long-Running Sessions | Diagnose context bloat/drift and select compaction, tool-output pruning, subagent isolation or fresh-session criteria. | E02 0039/0046/0047. |
| D7 Deterministic Guardrails and Least Privilege | Apply layered guardrails, least privilege and hooks to stop destructive actions even under adversarial instruction. | E01 0002/0011/0015/0017/0021/0025. |
| D8 Tool Design and Response Shaping | Design/assemble task-appropriate tools and shape responses, errors, execution and approvals. | E02 0036/0037. |

## E03 first-pass review — exam-0051 to exam-0075

### Batch summary

| ID range | Count | First-pass disposition |
|---|---:|---|
| 0051–0058 | 8 | Generic requirement-analysis items; remap, rewrite, move to prerequisite knowledge or retire. |
| 0059–0067 | 9 | Generic life-cycle stage items; not the guide's Configuration and SDLC Integration objective. Several falsely attribute stage names to the blueprint. |
| 0068–0075 | 8 | API-specific items contain useful concepts, but need key/format/source/distractor repair. |

### Per-question findings

#### `exam-0051` — messages-api-mechanics / single-choice
**Technical truth:** `SUPPORTED_GENERAL_CLAIM`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_5_COST_DIAGNOSIS`  
**Answer key:** `CORE_KEY_TRUE_BUT_GENERIC`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REMAP_AND_REWRITE`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about cost requirement. Which interpretation BEST matches the documented requirement-analysis approach. Select 1 response.
**Keyed answer:** `A`
**Finding:** Cost is a valid design constraint, but this item asks a generic requirements question rather than diagnosing a concrete cost driver. The guide's Domain 5 objective asks candidates to analyze usage/cost data and select caching, batch processing or token-budget optimizations. Move to Domain 5 and use an actual token/usage scenario.

#### `exam-0052` — messages-api-mechanics / single-choice
**Technical truth:** `SUPPORTED_GENERAL_CLAIM`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_7_SECURITY`  
**Answer key:** `CORE_KEY_TRUE_BUT_GENERIC`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REMAP_AND_REWRITE`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about security requirement. Which interpretation BEST matches the documented requirement-analysis approach. Select 1 response.
**Keyed answer:** `B`
**Finding:** Security/privacy are valid design considerations, but this is not a Messages API Mechanics objective. Domain 7 explicitly covers prompt injection/jailbreak, deterministic guardrails/least privilege and credential handling. Replace with a concrete application-security case and specific control.

#### `exam-0053` — messages-api-mechanics / single-choice
**Technical truth:** `GENERALLY_TRUE_NOT_OBJECTIVE_SPECIFIC`  
**Objective alignment:** `WEAK_OR_NO_EXAM_OBJECTIVE_ALIGNMENT`  
**Answer key:** `CORE_KEY_GENERAL`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `RETIRE_OR_MOVE_TO_FOUNDATIONAL_KNOWLEDGE`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about nonfunctional requirement. Which interpretation BEST matches the documented requirement-analysis approach. Select 1 response.
**Keyed answer:** `C`
**Finding:** Generic functional/nonfunctional requirements are not a standalone CCDV-F objective in the December guide. The question also contains no application-specific decision. Do not count it as Messages API coverage.

#### `exam-0054` — messages-api-mechanics / single-choice
**Technical truth:** `GENERALLY_TRUE_NOT_OBJECTIVE_SPECIFIC`  
**Objective alignment:** `POTENTIAL_DOMAIN_1_BUT_UNDERDEVELOPED`  
**Answer key:** `CORE_KEY_GENERAL`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_TO_DOMAIN_1_SCENARIO`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about business to technical. Which interpretation BEST matches the documented requirement-analysis approach. Select 1 response.
**Keyed answer:** `D`
**Finding:** Translation from business to technical requirements is broadly good practice. To align with Domain 1, it needs a concrete choice involving business requirements, error tolerance, audit constraints, orchestrator/subagent decomposition or execution environment.

#### `exam-0055` — messages-api-mechanics / multiple-response
**Technical truth:** `OPTIONS_ARE_TRUE_IN_DIFFERENT_CONTEXTS`  
**Objective alignment:** `WEAK_OBJECTIVE_ALIGNMENT`  
**Answer key:** `MULTIRESPONSE_KEY_NOT_RESPONSIVE`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `EXPLANATION_DOES_NOT_JUSTIFY_B`  
**Disposition:** `REWRITE_OR_RETIRE`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about infrastructure boundary. Which interpretation BEST matches the documented requirement-analysis approach? The team is evaluating the design using multiple documented considerations. Which TWO statements are the best-supported answers for this scenario. Select 2 responses.
**Keyed answer:** `['B', 'D']`
**Finding:** D is the infrastructure-constraint statement. B is a generic true definition of functional requirements, but the question asks about infrastructure boundaries and does not establish why B should be selected. The two-answer key is not justified by the stem. Rework into a coherent scenario and use plausible infrastructure alternatives.

#### `exam-0056` — messages-api-mechanics / single-choice
**Technical truth:** `GENERALLY_TRUE_NOT_DIRECT_GUIDE_CLAIM`  
**Objective alignment:** `POTENTIAL_DOMAIN_1_ARCHITECTURE_BUT_GENERIC`  
**Answer key:** `CORE_KEY_PLAUSIBLE`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_TO_ARCHITECTURE_DECISION`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about solution architecture. Which interpretation BEST matches the documented requirement-analysis approach. Select 1 response.
**Keyed answer:** `A`
**Finding:** Requirements and proposed architecture should be evaluated together, but current stem gives no architecture decision to make. Replace with a concrete tradeoff among known workflow, agentic orchestration, orchestrator/subagent split or managed/self-hosted runtime.

#### `exam-0057` — messages-api-mechanics / single-choice
**Technical truth:** `CORE_CLAIM_SUPPORTED`  
**Objective alignment:** `POTENTIAL_DOMAIN_2_MESSAGES_API`  
**Answer key:** `CORE_KEY_SUPPORTED_BUT_UNDER_SCENARIO`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `EXPLANATION_GENERIC`  
**Disposition:** `REWRITE_AS_LATENCY_SCENARIO`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about latency requirement. Which interpretation BEST matches the documented requirement-analysis approach. Select 1 response.
**Keyed answer:** `B`
**Finding:** Latency is relevant to choosing between realtime/streaming and batch processing (Messages API Mechanics). Current question is still a generic requirement definition and lacks a concrete latency target, workload or response deadline. Add a realistic scenario and direct API references.

#### `exam-0058` — messages-api-mechanics / single-choice
**Technical truth:** `GENERIC_FOUNDATIONAL_DEFINITION`  
**Objective alignment:** `NO_DIRECT_DECEMBER_OBJECTIVE`  
**Answer key:** `CORE_KEY_GENERAL`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `MOVE_TO_KNOWLEDGE_CHECK_OR_RETIRE`

**Question as written:** A product team is refining a Claude feature and the requirement is specifically about functional requirements. Which interpretation BEST matches the documented requirement-analysis approach. Select 1 response.
**Keyed answer:** `C`
**Finding:** A functional requirement describes required system behaviour in general software engineering, not a distinct listed Messages API competency. It may be retained as a prerequisite knowledge check but must not count as certification exam coverage.

#### `exam-0059` — configuration-sdlc / single-choice
**Technical truth:** `GENERIC_SDLC_CLAIM`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `CORE_KEY_GENERAL`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `RETIRE_AND_REPLACE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including develop phase. Which statement BEST matches the blueprint. Select 1 response.
**Keyed answer:** `D`
**Finding:** The guide's Configuration and SDLC Integration skill is about CLAUDE.md, settings.json, model pinning, prompt versions, plugin dependencies, CI integration and per-environment effects. This item tests a generic Development phase instead.

#### `exam-0060` — configuration-sdlc / multiple-response
**Technical truth:** `FALSE_ATTRIBUTION_OR_UNSUPPORTED_STAGE_CLAIM`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `MULTIRESPONSE_KEY_UNSUPPORTED_AS_BLUEPRINT_CLAIM`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `EXPLANATION_DOES_NOT_ESTABLISH_GUIDE_SUPPORT`  
**Disposition:** `RETIRE_AND_REPLACE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including implement stage. Which statement BEST matches the blueprint? The team is evaluating the design using multiple documented considerations. Which TWO statements are the best-supported answers for this scenario. Select 2 responses.
**Keyed answer:** `['C', 'D']`
**Finding:** The question asserts Implement is a stage “named by the blueprint.” The guide does not present that generic stage list in its Configuration and SDLC objective. B and D may be generally true SDLC statements, but they do not establish the blueprint claim. Retire/replace with an artifact/environment configuration item.

#### `exam-0061` — configuration-sdlc / single-choice
**Technical truth:** `GENERIC_SDLC_CLAIM`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `CORE_KEY_GENERAL`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `RETIRE_AND_REPLACE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including operate phase. Which statement BEST matches the blueprint. Select 1 response.
**Keyed answer:** `A`
**Finding:** Operation is a general system-life-cycle activity, but the question does not test a configuration artifact, CI change or impact across environments as required by the guide objective.

#### `exam-0062` — configuration-sdlc / single-choice
**Technical truth:** `GENERIC_SDLC_CLAIM`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `CORE_KEY_GENERAL`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `RETIRE_AND_REPLACE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including maintain phase. Which statement BEST matches the blueprint. Select 1 response.
**Keyed answer:** `B`
**Finding:** Maintenance is a generic life-cycle concept. The guide objective instead tests configuration/SDLC artefacts and how configuration changes affect environments. Replace.

#### `exam-0063` — configuration-sdlc / single-choice
**Technical truth:** `FALSE_ATTRIBUTION`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `KEY_FALSE_AS_BLUEPRINT_CLAIM`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `EXPLANATION_FALSE_ATTRIBUTION`  
**Disposition:** `RETIRE_AND_REPLACE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including maintain stage. Which statement BEST matches the blueprint. Select 1 response.
**Keyed answer:** `C`
**Finding:** The item claims “Maintain is an explicit life-cycle stage named by the blueprint.” The guide's objective does not enumerate this stage. The general idea of maintenance may be true, but the attribution to the guide is unsupported.

#### `exam-0064` — configuration-sdlc / single-choice
**Technical truth:** `GENERIC_SDLC_FRAMEWORK`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `CORE_KEY_GENERAL_NOT_BLUEPRINT_SPECIFIC`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `MOVE_TO_FOUNDATIONAL_KNOWLEDGE_OR_REPLACE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including life-cycle framework. Which statement BEST matches the blueprint. Select 1 response.
**Keyed answer:** `D`
**Finding:** Generic SDLC frameworks may describe development, implementation, operation and maintenance, but this does not test the specific CCDV-F Configuration and SDLC skill. If retained, move to foundation knowledge.

#### `exam-0065` — configuration-sdlc / multiple-response
**Technical truth:** `ONE_RELEVANT_KEY_ONLY`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `WRONG_SECOND_KEY`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `EXPLANATION_SUPPORTS_ONLY_OPERATIONAL_OWNERSHIP`  
**Disposition:** `RETIRE_OR_REWRITE_SINGLE_CHOICE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including operational ownership. Which statement BEST matches the blueprint? The team is evaluating the design using multiple documented considerations. Which TWO statements are the best-supported answers for this scenario. Select 2 responses.
**Keyed answer:** `['A', 'B']`
**Finding:** A (feature includes operation and maintenance after implementation) answers operational ownership. B (development is part of system life cycle) is not a second statement about ownership. Current multiple-response key is invalid.

#### `exam-0066` — configuration-sdlc / single-choice
**Technical truth:** `FALSE_ATTRIBUTION`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `KEY_FALSE_AS_BLUEPRINT_CLAIM`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `EXPLANATION_FALSE_ATTRIBUTION`  
**Disposition:** `RETIRE_AND_REPLACE`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including develop stage. Which statement BEST matches the blueprint. Select 1 response.
**Keyed answer:** `A`
**Finding:** The guide does not name “Develop” as an explicit lifecycle stage in the configuration/SDLC objective. This is generic SDLC content falsely attributed to the blueprint.

#### `exam-0067` — configuration-sdlc / single-choice
**Technical truth:** `GENERIC_SDLC_CLAIM`  
**Objective alignment:** `MISALIGNED_TO_CONFIGURATION_AND_SDLC_INTEGRATION`  
**Answer key:** `CORE_KEY_GENERAL`  
**Distractors:** `UNREALISTIC_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REPLACE_WITH_CONFIGURATION_CHANGE_SCENARIO`

**Question as written:** A team is planning the complete production life cycle of a Claude feature, including lifecycle continuity. Which statement BEST matches the blueprint. Select 1 response.
**Keyed answer:** `B`
**Finding:** Long-term operation and change management are reasonable but this generic statement does not test the guide's specific configuration artifacts, CI and environment-propagation competencies.

#### `exam-0068` — messages-api-mechanics / single-choice
**Technical truth:** `TECHNICAL_CLAIM_SUPPORTED`  
**Objective alignment:** `ALIGNED_TO_MESSAGES_API_MECHANICS`  
**Answer key:** `CORE_KEY_CORRECT`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `EXPLANATION_TOO_GENERIC`  
**Disposition:** `REWRITE_AS_REPEATED_PDF_FILE_SCENARIO`

**Question as written:** A production Claude integration has a requirement specifically about PDF input: Uploaded documents can be referenced later by file_id. Which implementation BEST matches the documented behavior. Select 1 response.
**Keyed answer:** `C`
**Finding:** The Files API supports PDF document content and a file can be referenced in later Messages requests by file_id. Current official PDF support says use Files API for large or repeatedly used PDFs. The claim is right, but the stem is close to a definition and the distractors are implausible. Test upload once, reuse file_id, and document the hosted-Anthropic requirement where relevant.

#### `exam-0069` — messages-api-mechanics / single-choice
**Technical truth:** `TECHNICAL_CLAIM_SUPPORTED`  
**Objective alignment:** `ALIGNED_TO_MESSAGES_API_MECHANICS`  
**Answer key:** `CORE_KEY_CORRECT_BUT_SYNTAX_IMPRECISE`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `EXPLANATION_TOO_SHORT`  
**Disposition:** `REWRITE_AS_REQUEST_CONFIGURATION_SCENARIO`

**Question as written:** A developer must control how Claude uses the supplied tools. The requirement is specifically about tool choice none. Which configuration is the BEST fit. Select 1 response.
**Keyed answer:** `D`
**Finding:** `tool_choice` value is an object such as {type:"none"}; the bare phrase “tool_choice none” is shorthand. The API primer says `none` prevents use of any provided tool. Add a scenario where tool definitions exist but the application requires a no-tool answer, and use the exact object syntax.

#### `exam-0070` — messages-api-mechanics / multiple-response
**Technical truth:** `BATCH_CLAIMS_SUPPORTED_BUT_OVERLAPPING`  
**Objective alignment:** `ALIGNED_TO_MESSAGES_API_MECHANICS_AND_DOMAIN_5_COST`  
**Answer key:** `MULTIRESPONSE_KEY_REDUNDANT`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `EXPLANATION_REPEATS_DISCOUNT_CLAIM`  
**Disposition:** `REWRITE_ONE_OPTION_TO_ASYNC_COMPLETION`

**Question as written:** The workload is explicitly asynchronous and cost is a major constraint. Which API tradeoff gives the documented pricing benefit while accepting delayed completion? The team is evaluating the design using multiple documented considerations. Which TWO statements are the best-supported answers for this scenario. Select 2 responses.
**Keyed answer:** `['A', 'C']`
**Finding:** The Batch API supports asynchronous processing and a 50% discount on input and output tokens. A and C both essentially state the discount; the second must test the distinct asynchronous workflow/handling of batch completion, not restate the same saving.

#### `exam-0071` — messages-api-mechanics / single-choice
**Technical truth:** `TECHNICAL_CLAIM_SUPPORTED`  
**Objective alignment:** `ALIGNED_TO_MESSAGES_API_MECHANICS`  
**Answer key:** `CORE_KEY_CORRECT`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `EXPLANATION_GENERIC`  
**Disposition:** `KEEP_CONCEPT_REWRITE_DISTRACTORS`

**Question as written:** A service must process hundreds of thousands of non-urgent requests overnight, and immediate interactive responses are unnecessary. Which API strategy best fits the workload? Select 1 response.
**Keyed answer:** `A`
**Finding:** Overnight, latency-tolerant bulk work is a sound Batch API use case; the current official pricing page says it supports asynchronous processing of large volumes at 50% discount. Keep the concept but make distractors plausible (streaming interactive request, synchronous requests, batching with immediate result assumption).

#### `exam-0072` — messages-api-mechanics / single-choice
**Technical truth:** `GENERAL_PROVIDER_CLAIM_SUPPORTED_BUT_VAGUE`  
**Objective alignment:** `POTENTIAL_DOMAIN_2_APPLICATION_BOUNDARY`  
**Answer key:** `CORE_KEY_TOO_GENERIC`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `NO_TECHNICAL_PROVIDER_SOURCE`  
**Disposition:** `REWRITE_WITH_NAMED_PROVIDER_AND_OFFICIAL_DOC`

**Question as written:** A production Claude integration has a requirement specifically about third-party providers: Provider-specific mechanics differ from the direct Anthropic API. Which implementation BEST matches the documented behavior. Select 1 response.
**Keyed answer:** `B`
**Finding:** The guide's preparation material distinguishes first-party API vs cloud-provider routes, but this question only states that provider paths differ. It does not test model ID, endpoint, credential or request mechanics. Name Bedrock/Vertex/Foundry and cite the respective official Anthropic/provider docs; avoid generic recognition.

#### `exam-0073` — messages-api-mechanics / single-choice
**Technical truth:** `SUPPORTED_FEATURE_BUT_WRONG_ANSWER`  
**Objective alignment:** `ALIGNED_TO_MESSAGES_API_MECHANICS`  
**Answer key:** `WRONG_ANSWER_KEY`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `EXPLANATION_DOES_NOT_ANSWER_QUESTION`  
**Disposition:** `REWRITE_PROMPT_CACHE_BREAKPOINT`

**Question as written:** A service repeatedly sends an unchanged policy prefix followed by changing questions. Which API feature reduces repeated processing of that stable prefix? Select 1 response.
**Keyed answer:** `C`
**Finding:** The question asks which feature reduces repeated processing of an unchanged prefix. The answer should be prompt caching using `cache_control`/an automatic or explicit cache breakpoint, not the supported TTL values. The current official caching docs make this distinction.

#### `exam-0074` — messages-api-mechanics / single-choice
**Technical truth:** `TECHNICAL_CLAIM_SUPPORTED`  
**Objective alignment:** `ALIGNED_TO_MESSAGES_API_MECHANICS`  
**Answer key:** `CORE_KEY_CORRECT_BUT_RECALL_LEVEL`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `MOVE_TO_KNOWLEDGE_CHECK_OR_REWRITE`

**Question as written:** A production Claude integration has a requirement specifically about Messages API: Applications supply the model and message content to generate a response. Which implementation BEST matches the documented behavior. Select 1 response.
**Keyed answer:** `D`
**Finding:** Messages API uses structured message content, but this is a basic description, not a scenario requiring the learner to reason about roles, blocks or request fields. Move to knowledge check or make the role/content handling matter in a realistic case.

#### `exam-0075` — messages-api-mechanics / multiple-response
**Technical truth:** `TECHNICAL_CLAIMS_TRUE_BUT_ONE_NOT_RESPONSIVE`  
**Objective alignment:** `ALIGNED_TO_MESSAGES_API_MECHANICS`  
**Answer key:** `CURRENT_KEY_NOT_JUSTIFIED_BY_GENERIC_STEM`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `EXPLANATION_OVERSTATES_PDF_RELEVANCE`  
**Disposition:** `REWRITE_STEM_TO_SPECIFY_PDF_OR_SINGLE_CHOICE`

**Question as written:** A document will be used across many requests. The team wants to avoid retransmitting the same file bytes every time. Which API capability BEST fits? The team is evaluating the design using multiple documented considerations. Which TWO statements are the best-supported answers for this scenario. Select 2 responses.
**Keyed answer:** `['A', 'D']`
**Finding:** D (upload returns an identifier that can be reused as file_id) answers the generic repeated-document use case. A (PDF support) is only responsive if the document is explicitly a PDF. Rewrite the stem to specify repeatedly reused PDF, then A+D are both relevant, or change to single-choice and remove the PDF claim.

## E01/E02 independent blind verification — exam-0001 to exam-0050

### Independent verification summary

These items were independently checked against raw prompts, options, answer keys and explanations, plus current official sources. The result is not a rubber-stamp of the earlier first-pass status.

- Several core ideas are supported (workflow selection, orchestration, hooks, bounded runs, subagent isolation, tool-use loop behaviour), but the bank repeatedly uses unrelated recycled distractors and generic stock explanations.
- The main hard failures are: a mis-keyed multi-response turn-budget item (`0020`), a misleading self-hosted runtime statement (`0024`), a false allowed-tools/audit combination (`0025`), false guide/framework attribution (`0032`–`0034`), duplicate/tautological multi-response logic (`0035`), wrong or unresponsive multi-response keys (`0040`, `0045`, `0050`), incomplete tool-use next-step answer (`0042`), and incomplete `disable_parallel_tool_use` qualification (`0044`).
- The meaning of `allowed_tools` is runtime-specific. Current Agent SDK material distinguishes the tools exposed from calls that may run without a permission prompt; do not label the term simply correct or incorrect without naming the SDK settings and permission mode (`0015`, `0021`, `0031`, `0025`).
- **No E01/E02 item is independently cleared for mock eligibility.** Even items with supported keys need better distractors, explanation quality and/or a more diagnostic scenario.

### Per-question independent findings

#### `exam-0001` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED_WITH_QUALIFICATION`  
**Objective alignment:** `ALIGNED_BUT_TOO_ABSTRACT`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE`

**Finding:** One-shot factual work usually does not need agentic orchestration is a reasonable architecture inference, but the guide's explicit criterion is business requirements, error tolerance and audit constraints. It does not state the one-shot rule verbatim. Preserve the workflow-versus-agent concept; replace the abstract statement with a concrete requirement scenario and add direct current Agent SDK/architecture evidence.

#### `exam-0002` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED_SECURITY_PRINCIPLE`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_7`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REMAP_AND_REWRITE`

**Finding:** Least privilege for a destructive action is directly aligned with Domain 7 Deterministic Guardrails and Least Privilege, not merely Domain 1 architecture. The stem says permission principle but the keyed answer is a broad principle. Rewrite around an actual destructive tool, enforceable hook/permission boundary and authorization; use current Security/Hook documentation.

#### `exam-0003` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED_WITH_QUALIFICATION`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_WITH_DIRECT_SOURCE`

**Finding:** Independent, well-scoped work can be parallelized and coordinated, but parallel execution is not automatically safer or faster where tasks share state or side effects. Current Managed Agents docs support parallelization of independent subtasks. Keep the concept; make the scenario include independent read-only tasks and replace absurd distractors with plausible serial/parallel alternatives.

#### `exam-0004` — architecture-runtime-selection / single-choice
**Technical truth:** `PARTIALLY_SUPPORTED_OVERGENERALIZED`  
**Objective alignment:** `ALIGNED_BUT_SOURCE_TOO_BROAD`  
**Answer key:** `CORE_KEY_PLAUSIBLE`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_TO_GUIDE_CRITERIA`

**Finding:** The guide explicitly names business requirements, error tolerance, audit constraints, orchestrator/subagent decomposition and managed versus self-hosted sandbox selection. The answer adds determinism, flexibility, latency, cost and operational control without distinguishing explicit guide criteria from engineering inference. Rewrite with the exact guide factors and identify any extra criteria as scenario constraints.

#### `exam-0005` — architecture-runtime-selection / multiple-response
**Technical truth:** `BOTH_CORES_PLAUSIBLE`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `KEY_ACCEPTABLE_BUT_TERMINOLOGY_UNGROUNDED`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_AND_ADD_EVIDENCE`

**Finding:** Dynamic autonomy trades flexibility for more orchestration/model use, and multiagent coordination can delegate and synthesize. The guide uses orchestrator/subagent decomposition; current Managed Agents describes coordinator/subagents. “Manager or supervisor pattern” is not a named guide requirement. Replace generic terminology with the guide's wording and source both statements.

#### `exam-0006` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED_WITH_TERMINOLOGY_QUALIFICATION`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_AND_SOURCE`

**Finding:** A coordinating agent can delegate focused tasks and synthesize results. The current Managed Agents documentation describes an agent coordinating with others and reading subagent reports. “Supervisor pattern” is generic terminology; prefer orchestrator/coordinator and specify the actual product/runtime.

#### `exam-0007` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `DEDUPLICATE_WITH_0009_AND_REWRITE`

**Finding:** Known deterministic sequence and branching is a good fit for a predefined workflow. The core answer is sound, but it repeats the same principle as exam-0009. Keep one item; use the freed slot for a different architecture decision tied to error tolerance or audit constraints.

#### `exam-0008` — architecture-runtime-selection / single-choice
**Technical truth:** `PARTIALLY_SUPPORTED`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_PLAUSIBLE`  
**Distractors:** `DISTRACTOR_AND_SOURCE_MISMATCH`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_AND_REPLACE_SOURCE`

**Finding:** Multiagent orchestration is best suited to complex tasks or multiple well-scoped tasks. Parallel subagents increase token use, but “small tasks can cost more” is a relative cost inference, not a threshold the source establishes. The current prompt-best-practices reference is not an adequate source for subagent cost. Reframe around independent well-scoped tasks and explicit overhead.

#### `exam-0009` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `DUPLICATE_REPLACE`

**Finding:** This repeats exam-0007's known sequence / predetermined workflow concept. The answer is defensible, but two near-identical items do not broaden objective coverage. Retire or replace one.

#### `exam-0010` — architecture-runtime-selection / multiple-response
**Technical truth:** `BOTH_CORES_SUPPORTED`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `KEY_SUPPORTED`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `MERGE_WITH_0005_OR_REWRITE`

**Finding:** Both selected statements are generally defensible: agent-directed decisions add operational complexity versus fixed workflow, and an orchestrator can coordinate specialists. However, this duplicates exam-0005's same two claims and contributes little new discrimination. Keep only one well-constructed item.

#### `exam-0011` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED_SECURITY_PRINCIPLE`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_7`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `DUPLICATE_AND_REMAP`

**Finding:** This repeats the narrow destructive-action least-autonomy question in exam-0002. It also belongs under Domain 7 least privilege/deterministic guardrails. Keep one version and rewrite it as an application-security scenario.

#### `exam-0012` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED_WITH_SCOPE_QUALIFICATION`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_WITH_ISOLATION_CAVEAT`

**Finding:** Subagents can isolate work in separate contexts and return a concise result. The stem's noisy side-task scenario aligns with subagent isolation. Do not imply filesystem, credential or sandbox isolation: Managed Agents documentation states that agents may have separate context threads while sharing the sandbox/filesystem/credentials. State exactly which isolation boundary is being tested.

#### `exam-0013` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `UNREALISTIC_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `DUPLICATE_REPLACE`

**Finding:** Near-duplicate of exam-0012: both test keeping intermediate side-task output out of the main context. Retire one or replace with a trace-based diagnosis showing the missing pattern.

#### `exam-0014` — architecture-runtime-selection / single-choice
**Technical truth:** `SUPPORTED_AS_CONCEPT`  
**Objective alignment:** `ALIGNED_BUT_NOT_DIAGNOSTIC`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `MOVE_TO_KNOWLEDGE_CHECK_OR_REWRITE`

**Finding:** The agent-versus-fixed-workflow distinction is sound, but this is a definition rather than the trace/description diagnosis requested by the Agent Pattern Diagnosis objective. It overlaps the general orchestration concept in exam-0001. Convert to a knowledge check or build a concrete trace where intermediate results require a new action decision.

#### `exam-0015` — agent-sdk-construction-hooks / multiple-response
**Technical truth:** `PRODUCT_SEMANTICS_UNDER_SPECIFIED`  
**Objective alignment:** `ALIGNED_TO_SDK_AND_SECURITY_BUT_AMBIGUOUS`  
**Answer key:** `NOT_CERTIFIABLE_AS_KEYED`  
**Distractors:** `DISTRACTORS_WEAK`  
**Explanation:** `EXPLANATION_OVERGENERALIZES_ALLOWLIST`  
**Disposition:** `REWRITE_PRODUCT_SPECIFICALLY`

**Finding:** A PreToolUse hook can inspect or deny a tool action. However, the meaning of allowed_tools depends on the Agent SDK and permission configuration: current official Cookbook distinguishes the tools set (which built-ins exist) from allowed_tools (which calls are permitted without a permission prompt / allow-rule). The stem does not name the runtime or permission mode, so the pair is not reliably keyed. Specify Claude Agent SDK, tools, allowed_tools, disallowed_tools and permission_mode precisely.

#### `exam-0016` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `AMBIGUOUS_DEPLOYMENT_CLAIM`  
**Objective alignment:** `OBJECTIVE_SHOULD_BE_ARCHITECTURE_RUNTIME_SELECTION`  
**Answer key:** `CORE_KEY_TOO_BROAD`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `MISLEADING_BLUEPRINT_ATTRIBUTION`  
**Disposition:** `REWRITE_HOSTING_BOUNDARY`

**Finding:** The guide asks candidates to choose a self-hosted harness or managed sandbox. The answer conflates application-hosted agent runtime with Anthropic-managed infrastructure. For Managed Agents, a self-hosted sandbox means the customer runs a worker for bash/file/custom tool calls while Claude and orchestration remain on Anthropic's side. State what is self-hosted.

#### `exam-0017` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED_WITH_PRODUCT_SCOPE`  
**Objective alignment:** `ALIGNED_TO_SDK_CONSTRUCTION_AND_HOOKS`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_WITH_EXACT_HOOK_EVENT`

**Finding:** Pre-tool interception is supported. Claude Code's hook reference identifies PreToolUse as a tool-call lifecycle event, while the Agent SDK has its own hook configuration. The stem should name the implementation and show a risky operation with a specific hook decision (e.g. deny), rather than treating all hooks as interchangeable.

#### `exam-0018` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED_CORE`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_AS_SCENARIO`

**Finding:** Hooks can enforce deterministic behaviour independent of the model choosing to comply. But the current answer is abstract and doesn't test hook configuration. Write a scenario where a required validation/audit/deny action must run at a defined lifecycle point.

#### `exam-0019` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED_CORE`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_WITH_CURRENT_SDK_SOURCE`

**Finding:** Agent SDK execution can be bounded with max_turns; the core answer is sound. A high-quality item should ask what happens when the limit is reached or how to set the bound, rather than a generic recognition question. Add current SDK reference and realistic distractors.

#### `exam-0020` — agent-sdk-construction-hooks / multiple-response
**Technical truth:** `SUPPORTED_TURN_LIMIT_ONLY`  
**Objective alignment:** `ALIGNED_BUT_MULTIRESPONSE_INVALID`  
**Answer key:** `WRONG_SECOND_ANSWER`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_SUPPORTS_ONLY_ONE_SELECTED_OPTION`  
**Disposition:** `REPLACE_SECOND_KEY_OR_REWRITE`

**Finding:** B (maximum turns) answers the stem. C (dynamic workflow as executable code) is true elsewhere but does not describe a turn-budget guardrail. The item asks for two responses but only one keyed answer addresses the stated requirement. Rewrite as single-choice or add a second distinct documented run-budget control, with the max-budget overrun caveat.

#### `exam-0021` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED_HIGH_LEVEL_WITH_PRODUCT_SCOPE`  
**Objective alignment:** `ALIGNED`  
**Answer key:** `CORE_KEY_SUPPORTED_BUT_UNDER_SPECIFIED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_RUNTIME_SPECIFICALLY`

**Finding:** Availability and permission are separate concepts, but their fields differ across Agent SDK and Managed Agents. Managed Agents permission policies govern when enabled tools run; disabling a tool removes it. Agent SDK differentiates the tools list and permission/allowed-tool rules. Name the product and exact fields.

#### `exam-0022` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `GENERALLY_VALID_BUT_NOT_EXAM_SPECIFIC`  
**Objective alignment:** `ALIGNED_TO_AGENT_SDK_CONSTRUCTION`  
**Answer key:** `CORE_KEY_PLAUSIBLE`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `SOURCE_IS_ONLY_EXAM_GUIDE`  
**Disposition:** `MOVE_TO_KNOWLEDGE_CHECK_OR_REWRITE`

**Finding:** The harness definition is broad engineering language; the guide expects building/correcting SDK definitions, custom loops/harnesses and hooks. A source-backed question should ask the learner to identify which layer owns a specific tool loop, permission decision or state boundary.

#### `exam-0023` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED`  
**Objective alignment:** `ALIGNED_TO_SDK_CONSTRUCTION_AND_HOOKS`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `KEEP_CONCEPT_REWRITE_DISTRACTORS`

**Finding:** Current dynamic workflow documentation describes a JavaScript orchestration script that spawns subagents in parallel or stages and stores results in variables. This is a good concept, though current options are obvious filler. Use a more plausible decision between lead-agent turn-by-turn delegation and script-defined workflow.

#### `exam-0024` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `MISLEADING_OR_AMBIGUOUS`  
**Objective alignment:** `ALIGNED_TO_ARCHITECTURE_RUNTIME_SELECTION_NOT_SDK_HOOKS`  
**Answer key:** `NOT_SAFE_AS_WRITTEN`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `OVERGENERALIZED_SELF_HOSTED_EXPLANATION`  
**Disposition:** `REWRITE_WITH_EXACT_ENVIRONMENT`

**Finding:** The phrase “self-hosted agent deployment keeps the agent runtime in infrastructure you operate” can falsely imply Claude/model/runtime orchestration is all self-hosted. The current Managed Agents guide explicitly distinguishes cloud sandbox from self-hosted sandbox: only the sandbox worker/tools are on customer infrastructure; Claude continues on Anthropic's side. Replace the answer with this boundary.

#### `exam-0025` — agent-sdk-construction-hooks / multiple-response
**Technical truth:** `SUPPORTED_POST_TOOL_HOOK`  
**Objective alignment:** `ALIGNED_TO_SDK_CONSTRUCTION_AND_HOOKS`  
**Answer key:** `WRONG_MULTIRESPONSE_KEY`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_INCLUDES_UNRELATED_ALLOWED_TOOLS_CLAIM`  
**Disposition:** `REWRITE_AS_SINGLE_CHOICE_OR_REKEY`

**Finding:** B (PostToolUse audit follow-up) directly answers post-tool audit. D (allowed-tools list limits which tools can be used) does not answer this question and is runtime-specific/ambiguous. With the current stem, only one answer is supported; the multiple-response format is invalid.

#### `exam-0026` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED_WITH_NAMING_QUALIFICATION`  
**Objective alignment:** `ALIGNED_TO_SDK_CONSTRUCTION`  
**Answer key:** `CORE_KEY_SUPPORTED_BUT_TERM_UNGROUNDED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_TO_SCRIPT_PARALLELISM`

**Finding:** Dynamic workflows use a JavaScript workflow script that can spawn subagents in parallel or stages and combine results. The guide/cookbook does not establish a generic API primitive literally named “workflow parallel primitive.” Use Promise.all or explicit script fan-out/join semantics only if demonstrated in the official workflow example; otherwise say “workflow script.”

#### `exam-0027` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED_POST_TOOL_HOOK`  
**Objective alignment:** `ALIGNED_TO_SDK_CONSTRUCTION_AND_HOOKS`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_RECYCLED_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_AS_AUDIT_SCENARIO`

**Finding:** PostToolUse hooks are a supported deterministic follow-up point. Name the exact hook event and product; make distractors plausible alternatives such as PreToolUse (before execution) and hook-free model logging.

#### `exam-0028` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `PARTIALLY_SUPPORTED_BUDGET_GUARDRAIL`  
**Objective alignment:** `ALIGNED_TO_AGENT_SDK_CONSTRUCTION`  
**Answer key:** `ANSWER_CORE_TRUE_EXPLANATION_FALSE`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `HARD_CAP_CLAIM_INCORRECT`  
**Disposition:** `REWRITE_CAVEAT_OVERRUN`

**Finding:** The Agent SDK offers max_budget_usd, but the run stops when the configured budget has been exceeded; it is not a guaranteed hard ceiling and may end over budget. The phrase “hard economic boundary” is inaccurate. Use as a guardrail, not a guaranteed spend cap.

#### `exam-0029` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `SUPPORTED_WITH_CAVEAT`  
**Objective alignment:** `ALIGNED_TO_AGENT_SDK_CONSTRUCTION`  
**Answer key:** `CORE_KEY_SUPPORTED_BUT_DUPLICATE`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_OMITS_OVERRUN_CAVEAT`  
**Disposition:** `DUPLICATE_MERGE_WITH_0028`

**Finding:** Same max-spend concept as exam-0028. Keep one question and explicitly state that run can already exceed the budget before stopping.

#### `exam-0030` — agent-sdk-construction-hooks / multiple-response
**Technical truth:** `SUPPORTED_BOTH_CAPABILITIES`  
**Objective alignment:** `ALIGNED_TO_AGENT_SDK_CONSTRUCTION_AND_HOOKS`  
**Answer key:** `KEY_PLAUSIBLE`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_GENERIC`  
**Disposition:** `REWRITE_SCENARIO_AND_ADD_DIRECT_SOURCES`

**Finding:** The Agent SDK provides agent-oriented orchestration, and PreToolUse can inspect/deny a tool action. These are two separate capabilities, both potentially correct. Build a scenario where the SDK manages an agent loop and a required hook blocks a risky operation; cite current SDK and hook docs separately.

#### `exam-0031` — agent-sdk-construction-hooks / single-choice
**Technical truth:** `PRODUCT_SEMANTICS_UNDER_SPECIFIED`  
**Objective alignment:** `ALIGNED_TO_AGENT_SDK_CONSTRUCTION`  
**Answer key:** `NOT_CERTIFIABLE_AS_WRITTEN`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_OVERGENERALIZES_ALLOWED_TOOLS`  
**Disposition:** `REWRITE_TO_DISTINGUISH_TOOLS_AND_PERMISSION`

**Finding:** Current Agent SDK documentation distinguishes `tools` (which built-in tools exist) and `allowed_tools` (which calls run without a permission prompt / allow-rules), alongside permission_mode and disallowed_tools. A bare claim that “allowed-tools list limits which tools an agent can use” conflates availability and permission. Name the setting and permission mode.

#### `exam-0032` — agent-pattern-diagnosis / single-choice
**Technical truth:** `FALSE_ATTRIBUTION_TO_GUIDE`  
**Objective alignment:** `WRONG_OBJECTIVE_FOR_RECOGNITION_ITEM`  
**Answer key:** `KEY_FALSE`  
**Distractors:** `TRIVIAL_DISTRACTORS`  
**Explanation:** `EXPLANATION_FALSE`  
**Disposition:** `RETIRE_AND_REPLACE`

**Finding:** The December 7 version 1.1 exam guide contains no occurrence of PydanticAI. A find over the PDF produced no match. The key explicitly claims the guide names it, so the answer is false. Replace with a guide-listed Agent SDK construction/runtime skill, not an external-framework trivia item.

#### `exam-0033` — agent-pattern-diagnosis / single-choice
**Technical truth:** `FALSE_ATTRIBUTION_TO_GUIDE`  
**Objective alignment:** `WRONG_OBJECTIVE_FOR_RECOGNITION_ITEM`  
**Answer key:** `KEY_FALSE`  
**Distractors:** `TRIVIAL_DISTRACTORS`  
**Explanation:** `EXPLANATION_FALSE`  
**Disposition:** `RETIRE_AND_REPLACE`

**Finding:** The current exam guide contains no occurrence of Strands, LangGraph or PydanticAI. A find for each name in the PDF produced no match. The question's claim that the guide lists these examples is false. Retire.

#### `exam-0034` — agent-pattern-diagnosis / single-choice
**Technical truth:** `FALSE_ATTRIBUTION_TO_GUIDE`  
**Objective alignment:** `WRONG_OBJECTIVE_FOR_RECOGNITION_ITEM`  
**Answer key:** `KEY_FALSE`  
**Distractors:** `TRIVIAL_DISTRACTORS`  
**Explanation:** `EXPLANATION_FALSE`  
**Disposition:** `RETIRE_AND_REPLACE`

**Finding:** The current guide contains no occurrence of Strands. A find of the exact term in the guide found no match. It is not a valid exam-guide attribution and is trivia, not an objective competency.

#### `exam-0035` — agent-pattern-diagnosis / multiple-response
**Technical truth:** `TRUE_BUT_REDUNDANT_SELECTIONS`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS`  
**Answer key:** `TWO_KEYS_REPEAT_ONE_CONCEPT`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_REPEATS_SAME_FACT`  
**Disposition:** `REWRITE_AS_SINGLE_CHOICE_OR_TWO_STEPS`

**Finding:** Both selected choices describe the same fact: the loop continues when stop_reason is tool_use and repeats model/tool execution. It is not a useful two-response item. Replace one selected option with the concrete next action (execute each client tool and return tool_result matching tool_use_id), or make it single-choice.

#### `exam-0036` — agent-pattern-diagnosis / single-choice
**Technical truth:** `SUPPORTED_CORE`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_8_TOOL_DESIGN`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REMAP_AND_REWRITE`

**Finding:** Tool-set curation is an explicit Domain 8 Tool Design and Response Shaping competency (assembling the tool set for performance). It is currently mapped to Domain 1 Agent Pattern Diagnosis. Re-map to Domain 8 and test choosing a minimal task-relevant set with plausible alternatives.

#### `exam-0037` — agent-pattern-diagnosis / single-choice
**Technical truth:** `SUPPORTED_CORE`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_2_MESSAGES_API`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REMAP_AND_REWRITE`

**Finding:** Multiple tool_use blocks in a single Messages API assistant response are API mechanics, not an agent-pattern diagnosis. The guide explicitly places tool use in Messages API Mechanics. The application chooses parallel/sequential execution and must return one tool_result per tool_use_id.

#### `exam-0038` — agent-pattern-diagnosis / single-choice
**Technical truth:** `SUPPORTED_CORE`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `DUPLICATE_AND_WEAK_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `KEEP_ONE_AND_DEDUPLICATE_0041`

**Finding:** A non-tool terminal reason such as end_turn ends the client tool loop. This is directly within the guide's Agent Pattern Diagnosis objective (tool-use loop termination). But exam-0041 tests the same point; retain one and replace the other.

#### `exam-0039` — agent-pattern-diagnosis / single-choice
**Technical truth:** `SUPPORTED_CORE`  
**Objective alignment:** `BETTER_FIT_DOMAIN_6_CONTEXT_MANAGEMENT`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REMAP_AND_REWRITE_AS_TRACE_DIAGNOSIS`

**Finding:** The claim that unbounded tool output can bloat context is valid, but the guide's Domain 6 Context Management objective explicitly covers context bloat/drift and pruning. This is not an actual trace diagnosis as currently worded. Remap to Domain 6 and add a concrete long-running session trace.

#### `exam-0040` — agent-pattern-diagnosis / multiple-response
**Technical truth:** `PARTLY_SUPPORTED_BUT_UNRESPONSIVE_SECOND_KEY`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS`  
**Answer key:** `MULTIRESPONSE_KEY_INVALID`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_CLAIMS_TWO_UNRELATED_FACTS`  
**Disposition:** `REWRITE`

**Finding:** A is a valid description of subagents. C (context-window management) is generally relevant to agent patterns but does not answer “subagents are not synonymous with fixed workflow.” Only A answers the stem. Rewrite as a single-choice item or make the stem ask about both subagent specialization and context growth.

#### `exam-0041` — agent-pattern-diagnosis / single-choice
**Technical truth:** `SUPPORTED_CORE`  
**Objective alignment:** `DUPLICATE_OF_0038`  
**Answer key:** `KEY_SUPPORTED_BUT_DUPLICATE`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `DEDUPLICATE_REPLACE`

**Finding:** Same stop_reason=end_turn terminal-loop concept as exam-0038. Keep only one, replacing the other with a different diagnostic case such as pause_turn or max_tokens handling if in scope and directly sourced.

#### `exam-0042` — agent-pattern-diagnosis / single-choice
**Technical truth:** `SUPPORTED_BUT_INCOMPLETE_NEXT_STEP`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS`  
**Answer key:** `ANSWER_TOO_INCOMPLETE`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_MENTIONS_BUT_DOES_NOT_SPECIFY_SEQUENCE`  
**Disposition:** `REWRITE_WITH_FULL_TOOL_ROUND_TRIP`

**Finding:** After stop_reason=tool_use the client must inspect tool_use blocks, execute each requested client-side tool and return matching tool_result blocks (same tool_use_id) in a subsequent user message, then continue the Messages API loop. “Continue” alone is incomplete.

#### `exam-0043` — agent-pattern-diagnosis / single-choice
**Technical truth:** `BLUEPRINT_MENTION_NOT_TECHNICAL_ANSWER`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS_BUT_NOT_TESTED`  
**Answer key:** `KEY_DOES_NOT_ANSWER_MEMORY_SCENARIO`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_CIRCULAR`  
**Disposition:** `RETIRE_AND_REPLACE`

**Finding:** The answer says memory is listed by the blueprint, not what memory does or how a failure is diagnosed. The stem asks for a memory pattern; blueprint membership is not a technical definition. Replace with a concrete case involving selecting durable relevant facts and avoiding dumping an unbounded history.

#### `exam-0044` — agent-pattern-diagnosis / single-choice
**Technical truth:** `CONDITIONALLY_CORRECT`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_2_MESSAGES_API`  
**Answer key:** `KEY_NEEDS_TOOL_CHOICE_CONTEXT`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_OMITS_VARIANT_BEHAVIOR`  
**Disposition:** `REMAP_AND_REWRITE`

**Finding:** `disable_parallel_tool_use=true` is nested in `tool_choice`. With `type:auto`, it yields at most one tool use; with `type:any` or `type:tool`, exactly one tool use. Since the stem does not specify tool_choice.type, the unqualified “at most one” claim is incomplete. Map to Messages API Mechanics and specify `type:auto`.

#### `exam-0045` — agent-pattern-diagnosis / multiple-response
**Technical truth:** `ONE_KEY_ANSWERS_COST_ONLY`  
**Objective alignment:** `ALIGNED_BUT_STEM_MISMATCH`  
**Answer key:** `MULTIRESPONSE_KEY_INVALID`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_D_SUPPORTS_REPEATABILITY_NOT_COST`  
**Disposition:** `REWRITE_OR_SINGLE_CHOICE`

**Finding:** A supports the cost/token overhead claim. D is about repeatability/enforceability of code-defined workflows and does not answer the cost stem. If testing cost, make it single-choice or add a second independent cost/latency statement with direct evidence.

#### `exam-0046` — agent-pattern-diagnosis / single-choice
**Technical truth:** `SUPPORTED_WITH_PRODUCT_QUALIFICATION`  
**Objective alignment:** `ALIGNED_TO_AGENT_PATTERN_DIAGNOSIS`  
**Answer key:** `CORE_KEY_SUPPORTED`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_OMITS_SANDBOX_BOUNDARY`  
**Disposition:** `KEEP_CONCEPT_REWRITE`

**Finding:** Dynamic workflow subagents are given their own fresh context and assigned prompt; this supports subagent/context isolation. Do not generalize to environment isolation: Managed Agents states subagents may share sandbox/filesystem/vault credentials while having separate conversation threads. Name the product surface.

#### `exam-0047` — agent-pattern-diagnosis / single-choice
**Technical truth:** `BROADLY_PLAUSIBLE_BUT_UNSOURCED`  
**Objective alignment:** `DUPLICATES_0043_MEMORY_CONCEPT`  
**Answer key:** `CORE_KEY_TOO_GENERIC`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `MOVE_TO_KNOWLEDGE_CHECK_OR_REPLACE`

**Finding:** A broad memory description is plausible, but it neither explains an implementation nor diagnoses a failure, and duplicates exam-0043. Replace with a source-grounded memory pattern scenario or knowledge check.

#### `exam-0048` — messages-api-mechanics / single-choice
**Technical truth:** `GENERIC_SYSTEMS_CONCEPT`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_2_MESSAGES_API`  
**Answer key:** `CORE_KEY_GENERAL_NOT_EXAM_SPECIFIC`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `SOURCE_GUIDE_ONLY`  
**Disposition:** `MOVE_TO_KNOWLEDGE_CHECK_OR_REPLACE`

**Finding:** Infrastructure requirements as generic systems terminology is not a listed Messages API Mechanics skill. It repeats exam-0055/E03's generic requirement material. Remove from exam pool or replace with a genuine configuration/integration boundary scenario.

#### `exam-0049` — messages-api-mechanics / single-choice
**Technical truth:** `GENERIC_SYSTEMS_CONCEPT`  
**Objective alignment:** `WEAK_ALIGNMENT_TO_REALTIME_BATCH_OBJECTIVE`  
**Answer key:** `CORE_KEY_GENERAL_NOT_SCENARIO`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `GENERIC_EXPLANATION`  
**Disposition:** `REWRITE_AS_REALTIME_VS_BATCH_SCENARIO`

**Finding:** Throughput definition is correct at a general level but not an exam-level Messages API decision. Use a concrete volume/deadline scenario to choose Batch API versus interactive/realtime requests and justify latency tradeoff.

#### `exam-0050` — messages-api-mechanics / multiple-response
**Technical truth:** `COST_CONCEPT_VALID_BUT_KEY_MISMATCH`  
**Objective alignment:** `MISALIGNED_TO_DOMAIN_5_COST_DIAGNOSIS`  
**Answer key:** `WRONG_SECOND_KEY`  
**Distractors:** `POOR_DISTRACTORS`  
**Explanation:** `EXPLANATION_ADDS_UNRELATED_FUNCTIONAL_REQ`  
**Disposition:** `REMAP_AND_REWRITE`

**Finding:** B (cost is a legitimate constraint) answers the stem. C (functional requirements describe what the system must do) does not answer a cost-constraint question. This should not be a two-response item. Re-map to Domain 5 Cost Diagnosis and Optimization and construct a cost-driver scenario involving caching, batching or token budgets.

## Official sources checked

Only first-party Anthropic / Claude / official exam-guide documentation was used for technical claims. General software-engineering principles were not silently substituted for guide objectives.

| Source | Used to verify |
|---|---|
| [December 7, 2026 exam guide v1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf) | Exact domain weights and skill definitions; especially D1/D2/D5/D6/D7/D8. |
| [Managed Agents multiagent orchestration](https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration) | Orchestrator/subagent behaviour, independent parallel subtasks, separate contexts. |
| [Managed Agents choosing an environment](https://platform.claude.com/docs/en/managed-agents/choosing-an-environment) | Managed cloud sandbox vs self-hosted sandbox; self-hosted worker runs tools on customer infrastructure while Claude remains Anthropic-side. |
| [Claude Agent SDK dynamic workflows cookbook](https://platform.claude.com/cookbook/claude-agent-sdk-08-dynamic-workflows) | Script-defined orchestration, subagents in parallel or stages, clean contexts, token overhead. |
| [Claude Agent SDK scheduled repository reviewer](https://platform.claude.com/cookbook/claude-agent-sdk-scheduled-repository-reviewer-scheduled-repository-reviewer) | Distinction between `tools`, `allowed_tools`, `permission_mode`, and `disallowed_tools`. |
| [Claude API usage primer](https://platform.claude.com/docs/en/claude_api_primer) | `tool_choice` modes and client tool-use loop. |
| [Messages TypeScript API reference](https://platform.claude.com/docs/en/api/typescript/messages) | Conditional behaviour of `disable_parallel_tool_use` for `auto`, `any`, and `tool`. |
| [Claude Code Hooks reference](https://code.claude.com/docs/en/hooks) | `PreToolUse` / `PostToolUse` event positions and hook decisions. |
| [Claude pricing — Batch processing](https://platform.claude.com/docs/en/about-claude/pricing) | Batch API async volume processing and 50% input/output token discount. |
| [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | Stable-prefix caching, `cache_control`, automatic/explicit breakpoints and TTL. |
| [Files API](https://platform.claude.com/docs/en/build-with-claude/files) | Upload once and reference uploaded file with `file_id`. |
| [PDF support](https://platform.claude.com/docs/en/build-with-claude/pdf-support) | PDF document block and using Files API for large/repeated PDFs. |

### Exact official-guide name search

Searches of the December v1.1 guide PDF for `PydanticAI`, `Strands` and `LangGraph` each returned no matching text. Therefore `exam-0032`, `exam-0033` and `exam-0034` are false claims about what the exam guide names; they must be retired/replaced, not merely re-sourced.

## Status and next steps

1. Keep all 75 questions provisional and excluded from timed mock exams.
2. For E03, replace/rewrite the generic requirements and lifecycle cluster before any further expansion of Messages API coverage.
3. Correct answer-key defects before editing wording; never polish a question with a wrong key.
4. Rebuild distractors as plausible misconceptions tied to the same objective, not generic API anti-pattern filler.
5. Add question-specific official source IDs and a supported claim note; avoid citing the exam guide as the technical source for product mechanics.
6. After corrections, run a blind second review on every revised item. Only then reconsider `mockEligible=true`.
7. Continue with E04 after E03 corrections are recorded; do not let batch progress imply release approval.

**Final disposition:** E03 first pass is complete; E01/E02 independent verification is complete. No item in these batches is released to mock exams by this review.