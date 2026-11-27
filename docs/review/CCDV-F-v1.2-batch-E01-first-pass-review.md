# CCDV-F v1.2 provisional review — Batch E01 (first pass)

**Scope:** first 25 records in the 317-item provisional exam-practice queue. Objective groups: Architecture and Runtime Selection (14) and Agent SDK Construction and Hooks (11).

**Target:** CCDV-F Exam Guide v1.1 effective 2026-12-07 only. This review does not use the November guide.

## Batch outcome

- 25/25 records inspected individually in the current v1.2 JSON and reconciled against the tracker.
- 0 promoted to the timed mock pool.
- 2 answer-key defects identified (`exam-0015`, `exam-0025`) because they incorrectly treat `allowed_tools` as an exclusive availability allowlist.
- 1 multi-response mismatch (`exam-0020`) where the second keyed choice is unrelated to the turn-budget scenario.
- 5 duplicate/near-duplicate relationships requiring merge, retirement or a genuinely different rewrite (`exam-0007`/`0009`, `exam-0005`/`0010`, `exam-0002`/`0011`, `exam-0012`/`0013`; plus #18 adjacent duplication with #17).
- Main recurring quality defect: distractors are recycled, unrelated filler; explanations mostly repeat the keyed answer and generic “other options are incorrect” phrasing.
- The question JSON has **not** been changed in this pass. Corrections must be proposed, source-checked and independently verified before a new collection version is released.

## Individual findings

### exam-0001 — Keep concept; rewrite

The one-shot versus multi-step premise is directionally sound, but the stem is a template rather than a realistic decision. Three distractors are recycled filler. The only source is the exam guide, which defines the objective but does not substantiate this technical principle.

### exam-0002 — Keep concept; rewrite

Least privilege is supported by the current security guide’s recommendation to enable the smallest tool set and require approval for high-impact or non-reversible actions. The abstract “autonomy” wording hides the specific control. Distractors are implausible filler.

### exam-0003 — Keep concept; rewrite

Independent research tasks can be parallelized with subagents; current SDK documentation supports separate conversations and parallel execution. The item should specify Agent SDK subagents or Managed Agents workflows and explain that independent work is the key condition.

### exam-0004 — Rewrite

The answer lists determinism, flexibility, latency, cost and operational control but the scenario gives no actual constraints. “Operational control” is not defined. The answer is a reasonable synthesis, not a sufficiently precise decision. Needs a concrete workload and better distractors.

### exam-0005 — Keep concept; rewrite

Both keyed statements are defensible: agentic flexibility has cost/latency tradeoffs, and a coordinating agent can delegate and synthesize. “Manager/supervisor” should be aligned to current coordinator/orchestrator language. The scenario does not create a meaningful need to select both and distractors are filler.

### exam-0006 — Keep concept; rewrite

The coordinating-agent concept is supported by current Managed Agents documentation. The term “supervisor pattern” is not the best current source wording and should be replaced with coordinator/orchestrator and precise delegation/synthesis behavior.

### exam-0007 — Canonical candidate; rewrite options

A known validation/extraction/transformation sequence is a suitable predefined workflow case. This is the best candidate to retain from the #7/#9 duplicate family. All distractors are irrelevant recycled statements; explanation needs to compare the deterministic workflow with alternatives.

### exam-0008 — Rewrite and strengthen evidence

Independent focused work and parallelization are supported, and official docs note that additional agents consume tokens. The stronger assertion that “small tasks can cost more when delegated” is an inference and should not be presented as a direct documented rule. Rewrite with supported wording.

### exam-0009 — Duplicate of exam-0007

Tests the same fixed-sequence/known-branching decision as exam-0007. Retain one canonical item; retire this one or rebuild it around a genuinely different workflow pattern.

### exam-0010 — Duplicate of exam-0005

The current v1.2 answer A+C is defensible for its current stem, but it repeats the same architecture tradeoff and coordinator pattern as exam-0005. Prior notes about an earlier version were not blindly reused. Merge/rebuild/retire.

### exam-0011 — Duplicate of exam-0002

Repeats the destructive-action/narrow-workflow least-autonomy scenario. Keep exam-0002 as the canonical candidate; rebuild or retire this record.

### exam-0012 — Keep concept; rewrite

Current Agent SDK docs explicitly say subagents run in their own conversation; intermediate tool calls/results stay in that context and only the final message returns to the parent. The item should avoid implying separate machine/filesystem sandboxing.

### exam-0013 — Duplicate of exam-0012

Same context-isolation competency, phrased differently. Retain #12 and rebuild this one around another documented subagent behavior or retire it.

### exam-0014 — Keep concept; rewrite scenario

The current SDK overview says an agent plans its own steps and calls tools; workflows use predefined paths. The current key captures the distinction, but the question is generic and only cites tool-loop mechanics. Add the precise SDK overview source and a concrete changing-intermediate-results scenario.

### exam-0015 — Answer-key defect; rewrite

A is incorrect/misleading: current Agent SDK docs say `allowed_tools` adds allow/auto-approval rules; unlisted tools remain available. To remove a tool definition, use `disallowed_tools` or constrain the declared tool set. B (PreToolUse hook) is supported. The multiple-response key must be rebuilt.

### exam-0016 — Rewrite scope

The answer conflates the Agent SDK (runs in an application-operated process) with Managed Agents (Anthropic-hosted harness, with cloud or self-hosted sandbox options). The guide objective requires the candidate to distinguish execution environment and harness ownership.

### exam-0017 — Keep concept; rewrite

Current Agent SDK hooks documentation explicitly defines PreToolUse as running before a tool call and allows the hook to block/modify the action. Keep this competency, replace filler distractors and add the exact current hook source.

### exam-0018 — Rewrite to a distinct hook decision

The statement is broadly true but merely repeats #17. Rebuild as a concrete distinction between PreToolUse (before, can block/modify) and PostToolUse (after, audit/augment output), or retire it.

### exam-0019 — Keep concept; rewrite

`max_turns` is a valid Agent SDK loop cap, but the item must specify Agent SDK rather than implying this is identical to Managed Agents. Use a current official Agent SDK example and explain the expected capped-run handling.

### exam-0020 — Multi-response key mismatch; rewrite

B (maximum turns) is relevant to the turn-budget stem. C (dynamic workflow code) is a different competency and is not justified by the scenario. Make this a single-choice turn-limit item or create a separate workflow item.

### exam-0021 — Keep concept; rewrite exact semantics

The high-level separation between tool exposure, permission mode and approval is valid, but the current item is too vague. In Agent SDK, `allowed_tools` pre-approves named calls; unlisted tools remain available unless disallowed. Test this precise distinction.

### exam-0022 — Keep concept; rewrite scenario

The current SDK overview supports the idea that the SDK supplies the agent loop, tools, context management, permissions, sessions and hooks. The item should ask which responsibilities remain with the application versus the SDK, not ask for an ungrounded definition of “harness”.

### exam-0023 — Keep concept; rewrite scope

The official Agent SDK dynamic-workflows cookbook supports a script-driven orchestration pattern with intermediate results held in script variables. Distinguish this Agent SDK cookbook feature from similarly named Managed Agents workflows. Replace filler distractors.

### exam-0024 — Rewrite hosting/runtime distinction

“Self-hosted agent deployment” is ambiguous. Agent SDK can run in an app-operated process; Managed Agents runs an Anthropic-hosted harness and can use Anthropic-managed or self-hosted sandboxes. These are separate decisions and the question currently conflates them.

### exam-0025 — Answer-key defect; rewrite

B (PostToolUse for audit after tool completion) is supported. D is false as written: `allowed_tools` is not an exclusive list of available tools. Use `disallowed_tools` or a constrained tool definition for actual availability restriction. Correct the key and add both precise sources.

## Critical source correction: `allowed_tools` semantics

The current Agent SDK Permissions documentation explains that `allowed_tools` entries create allow rules / auto-approval; tools not listed can remain available and flow through the permission mode. `disallowed_tools` removes a tool definition, and `PreToolUse` hooks can still inspect calls that an allow rule would otherwise approve. Therefore the keyed claims in `exam-0015` option A and `exam-0025` option D are incorrect as worded. These two records must not be promoted until their answer keys and scenarios are corrected.

## Cross-item source set consulted

1. CCDV-F Exam Guide v1.1 (effective 2026-12-07): https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf — exam objectives and format only.
2. Agent SDK overview: https://code.claude.com/docs/en/agent-sdk/overview — current boundary between Agent SDK, Client SDK and Managed Agents; SDK agent loop, tools and context management.
3. Agent SDK subagents: https://code.claude.com/docs/en/agent-sdk/subagents — focused tasks, independent context, parallelization and final-message return.
4. Agent SDK hooks: https://code.claude.com/docs/en/agent-sdk/hooks — PreToolUse/PostToolUse event semantics, blocking/modification and audit use.
5. Agent SDK permissions: https://code.claude.com/docs/en/agent-sdk/permissions — `allowed_tools`, `disallowed_tools`, permission modes and callback flow.
6. Managed Agents secure deployment: https://platform.claude.com/docs/en/managed-agents/secure-deployment — smallest tool set, `permission_policy`, approval for risky actions and untrusted input boundaries.
7. Managed Agents multiagent orchestration: https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration — coordinator, subagents and dynamic workflows.
8. Anthropic, Building effective agents: https://www.anthropic.com/research/building-effective-agents — durable workflow/agent distinction and cost/latency tradeoffs. Anthropic now flags that much of the tooling landscape described in the 2024 post has changed; use it only for high-level architecture principles, not current product/API specifics.
9. Claude Agent SDK dynamic workflows Cookbook: https://platform.claude.com/cookbook/claude-agent-sdk-08-dynamic-workflows — SDK script-orchestrated workflow pattern.
10. Agent SDK Cookbook scheduled repository reviewer: https://platform.claude.com/cookbook/claude-agent-sdk-scheduled-repository-reviewer-scheduled-repository-reviewer — example of `max_turns` and `max_budget_usd` in Agent SDK options.

## Status and next action

Every E01 item remains `legacy-provisional` and `mockEligible=false`. All 25 require a second, independent source/answer-key verification before any rewrite is accepted. Next: adjudicate E01 answer-key defects and duplicate families, then complete the 25-item objective review; after E01, continue E02 in the tracker’s fixed objective order.
