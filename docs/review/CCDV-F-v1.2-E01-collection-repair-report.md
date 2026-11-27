# E01 collection repair report — 2026-11-27

**Scope:** `exam-0001`–`exam-0025`. Repairs are applied to the working application collection. The immutable baseline remains unchanged. All 25 remain provisional pending a separate post-revision independent blind verification.

## Repair outcomes

- **exam-0001** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: agent-sdk-overview, managed-agents-overview; independent verification: **PENDING**.
- **exam-0002** — `security-safety/deterministic-guardrails-least-privilege`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-hooks, agent-sdk-permissions, prompt-injection-defense; independent verification: **PENDING**.
- **exam-0003** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-subagents; independent verification: **PENDING**.
- **exam-0004** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview, managed-agents-overview; independent verification: **PENDING**.
- **exam-0005** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-subagents, managed-agents-multiagent; independent verification: **PENDING**.
- **exam-0006** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-subagents, managed-agents-multiagent; independent verification: **PENDING**.
- **exam-0007** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview; independent verification: **PENDING**.
- **exam-0008** — `agents-workflows/agent-pattern-diagnosis`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-subagents; independent verification: **PENDING**.
- **exam-0009** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview, agent-sdk-hooks; independent verification: **PENDING**.
- **exam-0010** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview, agent-sdk-hooks; independent verification: **PENDING**.
- **exam-0011** — `security-safety/api-key-credential-handling`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, api-auth; independent verification: **PENDING**.
- **exam-0012** — `agents-workflows/agent-pattern-diagnosis`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-subagents; independent verification: **PENDING**.
- **exam-0013** — `agents-workflows/agent-pattern-diagnosis`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-subagents; independent verification: **PENDING**.
- **exam-0014** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview; independent verification: **PENDING**.
- **exam-0015** — `security-safety/deterministic-guardrails-least-privilege`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-permissions, agent-sdk-hooks; independent verification: **PENDING**.
- **exam-0016** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, managed-agents-environment, agent-sdk-overview; independent verification: **PENDING**.
- **exam-0017** — `agents-workflows/agent-sdk-construction-hooks`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-hooks; independent verification: **PENDING**.
- **exam-0018** — `agents-workflows/agent-sdk-construction-hooks`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-hooks; independent verification: **PENDING**.
- **exam-0019** — `agents-workflows/agent-sdk-construction-hooks`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview; independent verification: **PENDING**.
- **exam-0020** — `agents-workflows/agent-sdk-construction-hooks`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview, agent-sdk-python-reference; independent verification: **PENDING**.
- **exam-0021** — `security-safety/deterministic-guardrails-least-privilege`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-permissions; independent verification: **PENDING**.
- **exam-0022** — `agents-workflows/agent-sdk-construction-hooks`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-overview, agent-sdk-hooks; independent verification: **PENDING**.
- **exam-0023** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, legacy-laude-agent-sdk-08-dynamic-workflows, agent-sdk-subagents; independent verification: **PENDING**.
- **exam-0024** — `agents-workflows/architecture-runtime-selection`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, managed-agents-environment, managed-agents-overview; independent verification: **PENDING**.; reworked as Managed Agents session deletion versus separately uploaded Files API resource cleanup; no longer repeats the self-hosted sandbox environment decision
- **exam-0025** — `agents-workflows/agent-sdk-construction-hooks`; revised stem, four options, key and explanation; sources: exam-guide-v1-1, agent-sdk-hooks, agent-sdk-permissions; independent verification: **PENDING**.

## Integrity controls

- Stable question IDs preserved.
- Every item still has four unique option IDs and the exact response-count instruction.
- All 25 remain `mockEligible=false` and retain `reviewStatus=legacy-provisional` so the app continues to identify them as unverified.
- Before/after audit JSON is stored under `docs/review/repairs/E01/`.
- The repair ledger and master tracker now point to each audit record and contain the revised canonical JSON hash.
- The immutable baseline file is not modified.
- Answer-key letters and item types were preserved to avoid shifting collection-wide answer-position counts.

## Release decision

**Repair complete; independent verification pending.** No E01 item is promoted to mock eligibility by this repair pass.
