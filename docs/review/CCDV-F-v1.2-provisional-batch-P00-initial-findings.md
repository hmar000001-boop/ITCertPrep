# CCDV-F v1.2 provisional review — priority batch P00

**Review date:** 2026-11-27  
**Target:** Exam Guide v1.1, effective 2026-12-07 only  
**Scope:** 11 previously flagged legacy provisional exam-practice items  
**State:** First-pass source and item analysis complete; independent verification pending  
**Release status:** None of these 11 items is promoted to the timed mock pool by this report.

## Why this batch comes first

These items touch security, credential handling, tool execution boundaries, and agent orchestration. They were previously identified as possible answer-key defects. Their current v1.2 content was re-opened and assessed; earlier flags were treated as leads, not assumed to remain true.

The official December guide defines the exam's eight domains and skill objectives, the scenario-based multiple-choice format, the number of responses each item requires, 70 total items (60 scored and 10 unscored), and 120 minutes. It does not supply the technical evidence for every question: that must come from the corresponding current Anthropic technical document.

## Batch result summary

| ID | First-pass disposition | Key assessment | Main issue / action |
|---|---|---|---|
| `exam-0010` | Revise terminology and source | A+C are defensible | Replace “manager or supervisor” with the current “coordinator” framing; add official multiagent source; improve distractors |
| `exam-0260` | Rewrite and remap | B+C are conceptually plausible, but not source-complete | Mixes authorization and jailbreak objectives while filed under credential handling; replace generic authN/authZ statement with a directly documented control or split the item |
| `exam-0262` | Rewrite to documented control | B is conceptually correct | Generic authentication/authorization distinction has no supporting source in the question's source list; rewrite around `permission_policy` and map to deterministic guardrails/least privilege |
| `exam-0270` | Revise monitoring signals | C is supported; D needs a precise source | Replace generic “without recording secrets” assertion with a concrete documented Managed Agents event/webhook signal |
| `exam-0275` | Retain core answer, revise control language | A+B are defensible | Specify Managed Agents sandbox boundaries and the distinct tool permission/least-privilege controls; improve unrelated distractors |
| `exam-0282` | Retain key, update source and explanation | B is correct | Explain that `Authorization: Bearer <key>` is the current documented format while `x-api-key` remains a supported legacy alternative; replace weak distractors |
| `exam-0284` | Rewrite stem and source | D is conditional, not universal | “Mobile application” is too broad because App Attest supports direct iOS/macOS calls; narrow platform or include App Attest as a valid alternative |
| `exam-0285` | Retain key with execution-boundary clarification | A+D are conditionally correct | For custom tools, application code controls execution; Managed Agents permission policies do not automatically enforce approval on custom tools. Clarify that schema is not authorization |
| `exam-0288` | Rewrite stem and explanation | C is ambiguous for mutating calls | Current question describes updates; official docs say caller chooses execution order and generally recommend parallelism for independent read-only operations |
| `exam-0297` | Retain key, add precise source | A is correct | Add official server-tools source; current client tool-loop source is not the most precise evidence for server execution |
| `exam-0298` | Retain key, improve distractors | B is correct | Current official client tool-use documentation supports application execution and `tool_result`; current distractors are unrelated/easy to eliminate |

## Detailed findings

### `exam-0010` — agent coordination and architecture

**Current key:** A and C.  
**Finding:** The answer pair is defensible. The December guide's Architecture and Runtime Selection objective includes workflow-versus-agent decisions and subagent decomposition. Current official Managed Agents documentation describes one agent coordinating other agents, delegation of independent or specialized work, and separate context-isolated agent threads.  
**Required change:** use “coordinator” consistently with current documentation (or explicitly explain that “supervisor” is the pattern label used in the item). Add the official multiagent-orchestration source. Replace the distractors that are obviously unreasonable with plausible but incorrect architecture choices. The A tradeoff statement still needs a direct official reference or a narrower stem anchored in the guide's stated architecture-selection objective.

### `exam-0260` — authorization and adversarial text

**Current key:** B and C.  
**Finding:** The two selected ideas can both matter to the described scenario, but the item crosses two distinct security objectives and is filed under API Key and Credential Handling. The current official Managed Agents security guidance directly supports least tool set, permission policies, and keeping untrusted input away from powerful tools. It does not, in the evidence currently attached to this item, define the generic authentication-versus-authorization distinction used by option B.  
**Required change:** rewrite around one explicit December objective. Prefer a scenario about an agent reading untrusted content while holding a powerful tool, and ask for two directly documented controls. Alternatively split it into two focused items. Do not retain the current key without a technical source for both answers.

### `exam-0262` — authentication versus authorization

**Current key:** B.  
**Finding:** The distinction is conceptually correct, but the only attached source is the exam guide, and the current section is API Key and Credential Handling rather than Deterministic Guardrails and Least Privilege. Current Managed Agents docs give a directly testable mechanism: permission policies decide whether a call is allowed, denied, or held for approval.  
**Required change:** rewrite as a product-specific permission-policy scenario. For example, test when an irreversible or high-impact tool should use `always_ask`, with the conditions stated in the official guide. Remap to Deterministic Guardrails and Least Privilege. Do not present generic authorization terminology as an Anthropic-specific API rule.

### `exam-0270` — monitoring and incident investigation

**Current key:** C and D.  
**Finding:** Monitoring is explicitly covered in current Managed Agents documentation. The docs identify `evaluated_permission` on `agent.tool_use` and `agent.mcp_tool_use` events, session idle/budget/termination webhooks, and session review facilities. The wording “without recording secrets” is prudent, but the monitoring source currently identified does not establish that exact logging instruction.  
**Required change:** replace option D with a concrete signal from the official source, such as inspecting `evaluated_permission` on tool-use events or subscribing to the relevant session webhooks. Keep exactly two correct answers after rewrite. Remap to API Key and Credential Handling only if the revised stem explicitly concerns access monitoring; otherwise select the objective that the question actually tests.

### `exam-0275` — sandbox boundaries and separate controls

**Current key:** A and B.  
**Finding:** The key is defensible. Current Managed Agents documentation explains that sandbox controls have limits and do not replace separate tool permissions, least privilege, credential restrictions, or application controls. Sandboxing also does not secure custom tools or self-hosted infrastructure.  
**Required change:** make option A name the distinct, documented permission/least-privilege control instead of generic “authorization checks”. Make the Managed Agents sandbox scope explicit. Add both the secure-deployment and sandbox-risks sources. Replace unrelated distractors with plausible misunderstandings about sandbox isolation versus authorization/permission enforcement.

### `exam-0282` — API-key header format

**Current key:** B.  
**Finding:** Correct. Current official Authentication documentation shows an API key as `Authorization: Bearer <key>` and also says `x-api-key` remains supported as a legacy alternative. The current explanation is incomplete if learners might infer that `x-api-key` is invalid.  
**Required change:** replace the legacy source reference with the canonical Authentication page. Explain current preferred usage and the still-supported legacy header. Improve distractors using realistic but incorrect header/value formats; do not mark the legacy `x-api-key` form categorically wrong.

### `exam-0284` — keeping credentials out of a mobile client

**Current key:** D.  
**Finding:** D is appropriate for a browser-based app and for platforms where the documented App Attest flow is unavailable. However, the stem says “mobile application” without a platform, while current official docs support App Attest for genuine registered iOS/macOS apps that call the API directly and receive a short-lived token. D is therefore not uniquely correct for every mobile platform.  
**Required change:** narrow the scenario to a browser-based app, or to an Android client (explicitly without an iOS/macOS App Attest path), or add App Attest as another option in an Apple-platform-specific question. Update the technical source and mention the platform limitation in the explanation.

### `exam-0285` — tool schema and approval boundary

**Current key:** A and D.  
**Finding:** The tool schema claim is directly documented: a user-defined tool includes an `input_schema`. Approval is also a valid safe-execution pattern, but there is an important boundary: Managed Agents permission policies apply to configured built-in/MCP tools; custom tools are controlled by application code. The current explanation does not distinguish that.  
**Required change:** explicitly say the application must perform an approval check before executing a custom record-changing tool when human approval is required. Explain that `input_schema` describes arguments; it does not authorize a user or approve the operation. Replace distractors with plausible boundary misconceptions. Add Define tools and secure-deployment sources.

### `exam-0288` — parallel tool calls

**Current key:** C.  
**Finding:** The current stem describes tools that update resources. The official parallel tool-use guide says the API does not prescribe order; the application chooses. Independent read-only operations are usually safe to run concurrently, while operations with side effects, shared state or ordering requirements may be better run sequentially. Therefore the existing stem overgeneralizes parallel execution for mutating calls.  
**Required change:** change the scenario to independent read-only lookups and make the application responsible for deciding whether concurrent execution is safe. The answer should say multiple `tool_use` blocks can be returned in one assistant response and the application may execute them concurrently when the operations are independent and safe. Explain that parallel execution is not mandatory.

### `exam-0297` — server-tool execution side

**Current key:** A.  
**Finding:** Correct. The official server-tools documentation says server tools run within Anthropic's infrastructure; their result is returned in the response rather than being executed by the application's tool handler.  
**Required change:** add the specific server-tools source and improve the clearly unrelated distractors. The existing client tool-loop source is not sufficient by itself to support the server-execution statement.

### `exam-0298` — client-side tool execution round trip

**Current key:** B.  
**Finding:** Correct. Official tool-use docs say user-defined/client tools run in the application: the app receives `tool_use`, executes the function, and sends `tool_result` so Claude can continue. The existing `tool-use-loop` source is relevant.  
**Required change:** retain the key and source; improve the unrelated distractors and make the rationale explicitly distinguish client tools from server tools.

## Official evidence opened for this batch

1. **CCDV-F Exam Guide v1.1 (effective 2026-12-07):** https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf — Sections 4–5 define exam format, weights, domain skills and objective boundaries. The guide states 70 items (60 scored and 10 unscored), 120 minutes, scenario-based multiple-choice items, and that each item states how many responses to select.
2. **Multiagent orchestration:** https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration — coordinator delegation, parallelization, specialization and context-isolated agent threads.
3. **Secure your Managed Agents deployment:** https://platform.claude.com/docs/en/managed-agents/secure-deployment — permission policies, risky-action approval, least tool set and handling of untrusted input.
4. **Security risks and sandbox boundaries:** https://platform.claude.com/docs/en/managed-agents/secure-deployment-risks — limits of the sandbox and separation between sandbox controls, credentials, tools and application infrastructure.
5. **Review and monitor agent sessions:** https://platform.claude.com/docs/en/managed-agents/secure-deployment-monitoring — event fields, webhooks, session review and monitoring.
6. **Authentication:** https://platform.claude.com/docs/en/manage-claude/authentication — Authorization bearer API keys, legacy `x-api-key`, server-side credential handling and App Attest scope for iOS/macOS.
7. **Parallel tool use:** https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use — application-selected execution strategy, independent read-only parallelism and side-effect caveats.
8. **Define tools:** https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools — user-defined tool schema and `input_schema` requirements.
9. **Server tools:** https://platform.claude.com/docs/en/agents-and-tools/tool-use/server-tools — Anthropic-side execution semantics.
10. **How tool use works:** https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works — client/user-defined tool execution and `tool_result` round trip.

## Release gate for P00

- [x] Re-opened all 11 current v1.2 records, including prompts, choices, keys, explanations, section mapping and source IDs.
- [x] Checked relevant current official documentation and the December guide objectives.
- [x] Recorded first-pass findings in the review tracker.
- [ ] Apply approved content rewrites and source metadata changes to a new review candidate JSON.
- [ ] Have a second reviewer verify changed wording and answer keys against sources without relying on this first-pass conclusion.
- [ ] Run duplicate, objective mapping, option-count, answer-count and rationale consistency checks.
- [ ] Promote only individually approved exam-practice questions to the timed mock pool.

**Current release decision: all 11 remain provisional and excluded from timed mock exams until the remaining gates pass.**
