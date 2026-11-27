# E05 first-pass review and collection repair report (2026-11-27)

Batch: `exam-0101`–`exam-0140` (40 questions), processed as four internal blocks of ten. The original stems were largely generic/template statements; several recycled distractors were unrelated to Claude integration. The concepts were therefore reassessed and replaced with scenario items aligned to the December 7, 2026 guide.

All questions remain `legacy-provisional` and `mockEligible=false`. This report records first-pass source checking and repair only; it does not claim independent post-revision verification. The final full-bank source/duplicate pass refined 0102, 0103, 0105, 0106, 0128, 0130, 0139 and 0140; the latest changes are recorded as r2/r3 in the individual audit records.

## Block summaries

- Block 1 (`0101`–`0110`): spend-cap handling, required API-version header, browser-origin CORS diagnosis, request-size limits and Files API references, request-id diagnostics, unsupported file ingestion and conflicts.
- Block 2 (`0111`–`0120`): error-code fallback, SDK status mapping, token counting and SSE event payload handling.
- Block 3 (`0121`–`0130`): per-document citation enablement, index conventions, citable content and structured-output/strict-tool compatibility.
- Block 4 (`0131`–`0140`): JSON Schema limitations, explicit grammar limits and compilation, Files API lifecycle, and managed-settings propagation.

## Final question-by-question dispositions

> **Source of truth:** The question text, answer keys, options, explanations and rationales below are generated from the final active application collection after the last duplicate/source-quality revisions. The matching audit after-image is checked against that live record by `scripts/validate_repair_audit.py`. This section intentionally supersedes earlier draft wording in prior review notes.

### exam-0101 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A billing administrator confirms that the organization reached its monthly API spend cap. A Messages request returns HTTP 429 with `error.details.error_code` equal to `enforced_spend_limit_reached`. What should the integration do next? Select 1 response.
- **Options and rationales:**
  - **A.** Stop repeated automatic retries and surface the spend-cap condition for billing or access remediation; resume only when access is restored. — Correct. `enforced_spend_limit_reached` identifies the spend-cap condition; repeated retries cannot clear the cap.
  - **B.** Retry every few seconds because every HTTP 429 is a temporary rate-limit window. — Incorrect. Some 429 responses are transient rate limits, but the explicit spend-cap code identifies a persistent access/billing limit.
  - **C.** Treat the response as HTTP 529 overload and switch immediately to a different model. — Incorrect. HTTP 529 is the separate overloaded condition; this response is HTTP 429 with a spend-cap code.
  - **D.** Change the request JSON schema because a spend-cap response indicates malformed input. — Incorrect. A malformed request is generally a 400-class issue, not an enforced spend-cap response.
- **Final answer key:** A.
- **Explanation:** The specific error code distinguishes an enforced spend cap from an ordinary rate-limit event. Anthropic documents that a spend-cap 429 continues failing until access resumes and advises limiting retries. The code should stop a retry storm and route the condition to billing or workspace administration.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0102 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A raw REST client authenticates with the supported `x-api-key` header and sends a JSON Messages request, but the request omits `anthropic-version`. Which change satisfies the documented request-header requirements? Select 1 response.
- **Options and rationales:**
  - **A.** Add `anthropic-workspace-id` and use it as a substitute for the API version header. — Incorrect. `anthropic-workspace-id` selects a workspace for applicable credentials; it does not specify the API version.
  - **B.** Add a `retry-after` header to the request so the server can infer the API version. — Incorrect. `retry-after` is response metadata used for retry timing, not a request header that selects the API version.
  - **C.** Change `max_tokens` to a value containing the desired API version. — Incorrect. `max_tokens` controls output capacity and has no role in API version negotiation.
  - **D.** Include the required `anthropic-version` header; `x-api-key` remains a supported legacy API-key header. — Correct. The API overview lists `anthropic-version` as required. `x-api-key` is still supported as a legacy API-key authentication header, but it does not replace the version header.
- **Final answer key:** D.
- **Explanation:** Direct Claude API requests require the `anthropic-version` header. The API overview documents `x-api-key` as a supported legacy fallback for API-key authentication, but that authentication header does not replace API version selection. Include both the supported API-key header and the required version header in the raw REST request.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-auth` — Authentication; API overview, Authentication: required `anthropic-version` header; supported `x-api-key` legacy fallback; automatic SDK header management.; https://platform.claude.com/docs/en/api/overview#authentication
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0103 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A browser-based application receives HTTP 401 with the message `CORS requests are not allowed for this Organization`, even though the same API key works from the server. What should the integration change? Select 1 response.
- **Options and rationales:**
  - **A.** Rotate the API key because every HTTP 401 proves that the credential is malformed or expired. — Incorrect. The scenario states the same key works from the server; this specific 401 message identifies a browser-origin restriction, not a malformed key.
  - **B.** Remove the `Origin` header in browser JavaScript and keep the API key in the browser request. — Incorrect. Anthropic documents that no change to the browser request fixes this CORS restriction; the call must be made from the application backend.
  - **C.** Send the Claude API request from the application’s own backend instead of calling the API directly from the browser. — Correct. The documented resolution is to send the request from your own backend rather than calling the Claude API directly from a browser.
  - **D.** Convert the response to HTTP 403 by changing the workspace permissions before retrying. — Incorrect. Changing workspace permissions does not resolve the browser-origin CORS restriction.
- **Final answer key:** C.
- **Explanation:** The Claude API does not allow direct browser calls for organizations with this CORS restriction. The `Origin` header triggers the 401 message even when the key itself is valid; changing the browser request does not fix the restriction. Route the API call through the application backend and keep the API key server-side.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0104 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A user-facing application waits for a long Messages API response and receives HTTP 504. Product requirements call for progressive output, and the client must still detect failures that occur after streaming begins. Which design is most appropriate? Select 1 response.
- **Options and rationales:**
  - **A.** Increase `max_tokens` and treat the request as complete as soon as the HTTP headers arrive. — Incorrect. `max_tokens` is an output limit, not a streaming or timeout-recovery mechanism; HTTP headers do not prove completion.
  - **B.** Switch to the Message Batches API because batches return progressive text deltas to the same interactive request. — Incorrect. Message Batches are asynchronous bulk processing, not progressive output for the same interactive response.
  - **C.** Retry the same non-streaming request indefinitely; a 504 guarantees the next request will finish. — Incorrect. A 504 is a timeout; unlimited identical retries are not a reliable recovery strategy.
  - **D.** Use Messages API streaming for incremental delivery, while implementing explicit stream-error handling because streaming does not guarantee the request cannot fail. — Correct. Streaming provides progressive delivery, and the integration must still handle failures after the stream is opened.
- **Final answer key:** D.
- **Explanation:** Anthropic recommends the streaming Messages API for long-running requests when incremental delivery is needed. A stream can still terminate with an error, so the client must handle stream failures rather than treating streaming as a guarantee against timeouts.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
  - `streaming` — Streaming messages; Streaming messages: event types; error events; content block delta types; ping events; cumulative usage.; https://platform.claude.com/docs/en/build-with-claude/streaming
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0105 — `applications-integration` / `integration-resilience`

- **Format:** multiple-response; difficulty: advanced.
- **Final revised question:** An application sends a 150 MB Messages API request containing a large source document inline and receives HTTP 413 `request_too_large`. The source file itself is within the Files API upload limit. Which TWO changes fit the documented limits and usage pattern? Select 2 responses.
- **Options and rationales:**
  - **A.** Keep the Messages API request body within its 128 MB request-size limit; a larger request can be rejected with 413. — Correct. The Messages API request-size limit is 128 MB; requests above it can return 413 `request_too_large`.
  - **B.** Treat the Files API 500 MB upload limit as though it also raises the Messages API request-body limit to 500 MB. — Incorrect. The 500 MB limit applies to the Files API upload endpoint, not to Messages API request bodies.
  - **C.** Increase `max_tokens`, because the output-token budget controls the maximum request-body size. — Incorrect. `max_tokens` limits generated output, not the number of request bytes accepted by the endpoint.
  - **D.** Upload the large source file through the Files API and reference its `file_id` in the appropriate Messages content block instead of embedding the file bytes inline. — Correct. Upload the source separately with Files API and reference its returned file ID in Messages content; this keeps the large file bytes out of the Messages request body.
- **Final answer key:** A, D.
- **Explanation:** The first-party API documents separate request-size limits: 128 MB for the Messages API and 500 MB for the Files API. Uploading the source through Files API and referencing its file ID avoids embedding the large file bytes in the Messages request; the remaining Messages payload must still stay within its own limit.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
  - `files-api` — Files API; Files API: supported formats; file references; document/image/container_upload content blocks; upload lifecycle.; https://platform.claude.com/docs/en/build-with-claude/files
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0106 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A Messages API request fails with HTTP 400 `invalid_request_error`. The integration team is preparing a support case and needs to identify the exact failed API call. Which response value should it record with the diagnostic event? Select 1 response.
- **Options and rationales:**
  - **A.** The assistant message `stop_reason`, because it uniquely identifies every rejected request. — Incorrect. `stop_reason` describes how an assistant message ended. This request was rejected before an assistant response was produced.
  - **B.** The `request-id` response header returned with the API response. — Correct. The API response `request-id` header identifies the individual request and should be captured for diagnosis and support correlation.
  - **C.** The `retry-after` response header, even when the response does not provide one. — Incorrect. `retry-after` is retry timing metadata when supplied; it is not the identifier for the failed API call.
  - **D.** A `tool_use_id` from the response content, even though no assistant message was created. — Incorrect. `tool_use_id` correlates a tool invocation and its result in a tool-use conversation. No tool call was produced by this rejected request.
- **Final answer key:** B.
- **Explanation:** The Claude API returns a `request-id` response header that identifies the API request. The integration should capture that value with its diagnostic event so the failed call can be correlated during support investigation. A rejected HTTP 400 request does not require an assistant stop reason or tool-use identifier, and `retry-after` is retry timing metadata rather than a request correlation ID.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0107 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A user uploads a Word `.docx` contract, but the application attempts to reference it as a Messages API `document` block and receives an unsupported-format error. What is the documented correction? Select 1 response.
- **Options and rationales:**
  - **A.** Rename the `.docx` file to `.pdf` without changing its contents, then resend the same file ID. — Incorrect. Changing a filename extension does not convert the underlying format.
  - **B.** Convert the document to plain text and include its text content directly in the Messages request. — Correct. Convert the unsupported Word document to text and include that text as message content.
  - **C.** Send the Word file as an `image` block because all non-PDF documents use image input. — Incorrect. An image block is for supported image formats, not Word documents.
  - **D.** Wrap the original file ID in a `container_upload` block even when the goal is ordinary document reading. — Incorrect. `container_upload` is for sending files to code-execution workflows, not a workaround for unsupported document-block formats.
- **Final answer key:** B.
- **Explanation:** The Files API guide states that file types unsupported by the `document` block, including `.docx` and `.xlsx`, should be converted to plain text and included directly in the message. Renaming a file does not convert its content or MIME type.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `files-api` — Files API; Files API: supported formats; file references; document/image/container_upload content blocks; upload lifecycle.; https://platform.claude.com/docs/en/build-with-claude/files
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0108 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** An analytics workflow uploads a large CSV dataset so Claude’s code-execution tool can analyze and chart the rows. Which Messages content block should reference the uploaded dataset? Select 1 response.
- **Options and rationales:**
  - **A.** A `document` block with `media_type: application/pdf`, regardless of the CSV’s actual type. — Incorrect. A PDF document block misrepresents the uploaded CSV and does not route it to code execution.
  - **B.** An `image` block, because datasets are rendered as visual content before execution. — Incorrect. An image block is for supported image content, not a tabular dataset.
  - **C.** A `container_upload` block containing the uploaded `file_id` for the code-execution tool. — Correct. `container_upload` is the documented content-block type for sending a file to code execution.
  - **D.** A plain text block containing only the `file_id`, with no file content or upload block. — Incorrect. A bare ID in text is not the file-upload content block needed by the tool.
- **Final answer key:** C.
- **Explanation:** Anthropic’s Files API documentation distinguishes document/image references from `container_upload`, which sends an uploaded file to the code-execution tool for analysis. The block must match the intended processing path.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `files-api` — Files API; Files API: supported formats; file references; document/image/container_upload content blocks; upload lifecycle.; https://platform.claude.com/docs/en/build-with-claude/files
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0109 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** Two workers update the same resource. The second worker receives HTTP 409 because the resource was modified concurrently after it was read. What should the integration do before trying again? Select 1 response.
- **Options and rationales:**
  - **A.** Repeat the update with the stale version until the server accepts it. — Incorrect. Repeating the stale update leaves the underlying conflict unresolved.
  - **B.** Treat the response as authentication failure and rotate the API key. — Incorrect. Authentication failures are 401, not 409 conflict_error.
  - **C.** Ignore the conflict and mark the resource as updated locally. — Incorrect. Local success cannot be assumed when the server rejected the conflicting update.
  - **D.** Read the current resource state, reconcile the concurrent change, and retry only after resolving the conflict. — Correct. Retrieve the current state, reconcile the concurrent update, and retry the resolved operation.
- **Final answer key:** D.
- **Explanation:** HTTP 409 means the request conflicts with the current state of a resource, including concurrent modification. Anthropic’s documented correction is to resolve the conflict and then retry; blindly replaying stale state does not resolve it.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0110 — `applications-integration` / `integration-resilience`

- **Format:** multiple-response; difficulty: intermediate.
- **Final revised question:** An operations team is classifying two failures from the same integration: one response is HTTP 401 and the other is HTTP 403. Which TWO mappings are correct? Select 2 responses.
- **Options and rationales:**
  - **A.** HTTP 401 maps to `PermissionDeniedError`; inspect the resource’s business rules first. — Incorrect. This swaps the documented 401 and 403 mappings.
  - **B.** HTTP 401 maps to `AuthenticationError`; check whether the credential is missing, invalid, or otherwise rejected. — Correct. HTTP 401 maps to `AuthenticationError`; inspect the credential and authentication setup.
  - **C.** HTTP 403 maps to `PermissionDeniedError`; investigate whether the authenticated credential has permission for the requested resource. — Correct. HTTP 403 maps to `PermissionDeniedError`; inspect authorization for the resource or workspace.
  - **D.** HTTP 403 maps to `RateLimitError`; wait for a rate-limit window before checking access. — Incorrect. Rate limiting is HTTP 429, not 403.
- **Final answer key:** B, C.
- **Explanation:** Anthropic’s SDK error table distinguishes authentication from authorization: 401 is `AuthenticationError`, while 403 is `PermissionDeniedError`. The correct repair therefore differs: fix the credential for 401, and investigate resource/workspace permission for 403.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0111 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: advanced.
- **Final revised question:** A handler receives HTTP 429 with `error.type: rate_limit_error`, but a newly introduced `error.details.error_code` value is not in the handler’s local lookup table. What is the safest documented fallback? Select 1 response.
- **Options and rationales:**
  - **A.** Handle the error using its known `type` or HTTP status when the specific code is missing or unrecognized. — Correct. The docs explicitly recommend handling an absent or unknown code by its error type or HTTP status.
  - **B.** Treat every unrecognized code as a successful response because the API has changed its schema. — Incorrect. An unknown code does not convert a failure into a success.
  - **C.** Retry without limits until a recognized error code appears. — Incorrect. Unbounded retries are unsafe and do not provide a classification fallback.
  - **D.** Parse the human-readable message text and make it the only stable programmatic discriminator. — Incorrect. Human-readable error messages are not the recommended stable fallback; use type or status.
- **Final answer key:** A.
- **Explanation:** Anthropic notes that the set of error codes can grow. When a code is absent or unknown, integrations should fall back to the error `type` or HTTP status rather than failing closed on an incomplete list or parsing message prose.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0112 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: advanced.
- **Final revised question:** A Python SDK handler sees HTTP 503 with a response body whose `error.type` is `overloaded_error`. The team expects the SDK to raise `OverloadedError`. Which interpretation matches the documented SDK mapping? Select 1 response.
- **Options and rationales:**
  - **A.** The SDK always maps by the body’s `error.type`, so the response is equivalent to HTTP 529. — Incorrect. The documentation explicitly distinguishes a 503 with `overloaded_error` from a 529 response.
  - **B.** The SDK error-class table is based on HTTP status and error code; a 503 is handled through the general 5xx `InternalServerError` path, not the 529-specific class. — Correct. The class mapping uses status/code; 503 follows the general 5xx class path.
  - **C.** The SDK maps every 503 to `AuthenticationError` because the service is temporarily unavailable. — Incorrect. Authentication errors map to HTTP 401.
  - **D.** A 503 with an overloaded body is not an error and should be converted to a successful result. — Incorrect. HTTP 503 is still a server error and must be handled as a failure.
- **Final answer key:** B.
- **Explanation:** Anthropic documents that SDK error-class mapping follows HTTP status and error code, not only the body’s `error.type`. A 503 carrying `overloaded_error` is treated as a 5xx `InternalServerError`; the dedicated `OverloadedError` mapping is for HTTP 529.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `api-errors` — Claude API errors; Claude API errors: HTTP errors; retries; request-size limits; request IDs; browser CORS restriction; error codes.; https://platform.claude.com/docs/en/api/errors
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0113 — `applications-integration` / `messages-api-mechanics`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** Before sending a large request, a service needs an input-token estimate without generating a Claude response. Which API operation is designed for this preflight check? Select 1 response.
- **Options and rationales:**
  - **A.** Create a normal Message with `max_tokens` set to zero and discard the generated response. — Incorrect. The dedicated count endpoint performs preflight counting; a normal Messages call is not the documented substitute.
  - **B.** Submit a Message Batch and use the batch status as a token-count estimate. — Incorrect. Batch processing schedules asynchronous message work; it is not the token-count endpoint.
  - **C.** Call `POST /v1/messages/count_tokens` with the intended input and model; the endpoint counts tokens without creating the Message. — Correct. The count endpoint returns an input token count without creating the message.
  - **D.** Estimate tokens from character count and treat the estimate as the API’s returned `input_tokens` value. — Incorrect. A character heuristic is not the Token Counting API result and can be inaccurate.
- **Final answer key:** C.
- **Explanation:** The Token Counting API provides `POST /v1/messages/count_tokens` to count the input for a Messages request without creating a message. Its result is an input-token count, not a generated response.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `token-counting` — Token counting; Token counting: POST /v1/messages/count_tokens; input_tokens and request inputs.; https://platform.claude.com/docs/en/build-with-claude/token-counting
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0114 — `applications-integration` / `messages-api-mechanics`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A preflight request returns `{ "input_tokens": 18420 }`. The engineer needs to explain precisely what this number represents before setting an input budget. Which interpretation is correct? Select 1 response.
- **Options and rationales:**
  - **A.** It is the number of output tokens the model is expected to generate after tool execution. — Incorrect. The field is an input count, not an output forecast.
  - **B.** It is the count of user-visible text only; system instructions and tool definitions are excluded. — Incorrect. The documented total includes the system prompt and tools as well as messages.
  - **C.** It is the total number of tokens across both the input and the model’s future completion. — Incorrect. It does not combine input and future generated output.
  - **D.** It is the total input tokens across the supplied message list, system prompt, and tool definitions. — Correct. The returned field totals the input messages, system prompt, and tool definitions.
- **Final answer key:** D.
- **Explanation:** The API reference defines `input_tokens` as the total across the provided messages, system prompt, and tools. It does not predict or include the model’s future output tokens.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `token-counting` — Token counting; Token counting: POST /v1/messages/count_tokens; input_tokens and request inputs.; https://platform.claude.com/docs/en/build-with-claude/token-counting
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0115 — `applications-integration` / `messages-api-mechanics`

- **Format:** multiple-response; difficulty: intermediate.
- **Final revised question:** A team is measuring the planned input size for a request that includes application instructions and two client-tool definitions. Which TWO components must be represented in the count request to include those inputs? Select 2 responses.
- **Options and rationales:**
  - **A.** The output tokens Claude may generate later, because they are part of the request’s input total. — Incorrect. Future generated output is not part of the input token count.
  - **B.** The system prompt or system instructions supplied with the Message request. — Correct. System prompt content is included in the documented input total.
  - **C.** The client application’s database connection pool size, because it affects total token usage. — Incorrect. Database connection pool settings are application infrastructure, not Messages input content.
  - **D.** The tool definitions supplied in the `tools` field. — Correct. Tool definitions are included in the count when supplied in the request.
- **Final answer key:** B, D.
- **Explanation:** The Token Counting API counts the input message, system prompt, tools, and supported content included in the request. To measure the planned request accurately, the caller must include its actual system instructions and tool definitions; output tokens and infrastructure settings are not part of input_tokens.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `token-counting` — Token counting; Token counting: POST /v1/messages/count_tokens; input_tokens and request inputs.; https://platform.claude.com/docs/en/build-with-claude/token-counting
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0116 — `applications-integration` / `messages-api-mechanics`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A streaming client receives several `message_delta` events. Each event reports a newer `usage` value that already includes tokens counted earlier in the same response. How should the client update its usage display? Select 1 response.
- **Options and rationales:**
  - **A.** Treat each reported usage value as cumulative and replace the stored snapshot rather than summing every event. — Correct. Replace the previous usage snapshot with the latest cumulative value.
  - **B.** Add each event’s usage values together because each delta contains only the tokens created since the previous event. — Incorrect. The values are cumulative, not per-event increments.
  - **C.** Ignore `message_delta` usage and count the characters received in `text_delta` events instead. — Incorrect. Character counts are not a substitute for the API’s usage fields.
  - **D.** Wait for a `ping` event because it contains the authoritative token count for the full response. — Incorrect. A `ping` is a keepalive event, not the source of usage totals.
- **Final answer key:** A.
- **Explanation:** Anthropic specifies that token counts in the `usage` field of `message_delta` are cumulative. Summing successive cumulative snapshots would double-count earlier tokens; retain the latest snapshot.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `streaming` — Streaming messages; Streaming messages: event types; error events; content block delta types; ping events; cumulative usage.; https://platform.claude.com/docs/en/build-with-claude/streaming
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0117 — `applications-integration` / `messages-api-mechanics`

- **Format:** single-choice; difficulty: advanced.
- **Final revised question:** A tool call arrives over SSE as multiple `input_json_delta` fragments, and the first fragment is not valid standalone JSON. What should the stream consumer do? Select 1 response.
- **Options and rationales:**
  - **A.** Parse each fragment independently and execute the tool as soon as the first property appears. — Incorrect. Individual fragments may be incomplete JSON and should not trigger premature tool execution.
  - **B.** Accumulate the partial JSON fragments for that content block and parse the completed input when the block closes. — Correct. Buffer the partial JSON for that block and parse after `content_block_stop`.
  - **C.** Discard all fragments because tool inputs are delivered only in `text_delta` events. — Incorrect. Tool-use input arrives through `input_json_delta`, not `text_delta`.
  - **D.** Treat `content_block_start` as the final parsed tool input, even when its input object is incomplete. — Incorrect. The start event can contain an incomplete input object; it is not the final parsed input.
- **Final answer key:** B.
- **Explanation:** Tool-use streaming sends partial JSON strings in `input_json_delta` events. The documentation recommends accumulating those fragments and parsing the JSON when the corresponding content block completes, or using SDK streaming helpers.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `streaming` — Streaming messages; Streaming messages: event types; error events; content block delta types; ping events; cumulative usage.; https://platform.claude.com/docs/en/build-with-claude/streaming
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0118 — `applications-integration` / `messages-api-mechanics`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A direct SSE integration encounters a newly introduced event type after a platform update. The event is not one of the types recognized by the current client release. What is the recommended compatibility behavior? Select 1 response.
- **Options and rationales:**
  - **A.** Terminate every stream because the documented event sequence can never change. — Incorrect. The versioning policy permits new event types; hard failure on every unknown event is brittle.
  - **B.** Convert the unknown event into a visible text delta so the user can inspect its raw payload. — Incorrect. Not every event contains user-visible text; raw event data should not be appended to the transcript.
  - **C.** Handle unknown event types gracefully while continuing to process recognized events and preserving failure handling. — Correct. Preserve forward compatibility by tolerating unknown types while still processing recognized events safely.
  - **D.** Treat every unknown event as a completed `message_stop` event. — Incorrect. An unknown event is not evidence that the response has reached `message_stop`.
- **Final answer key:** C.
- **Explanation:** Anthropic’s streaming documentation states that new event types may be added and clients should handle unknown types gracefully. Unknown events should not be misrepresented as user text or as terminal completion.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `streaming` — Streaming messages; Streaming messages: event types; error events; content block delta types; ping events; cumulative usage.; https://platform.claude.com/docs/en/build-with-claude/streaming
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0119 — `applications-integration` / `messages-api-mechanics`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A UI stream parser occasionally receives `event: ping` between content events. Users report that the chat transcript sometimes displays the word “ping” as if Claude wrote it. What should the parser change? Select 1 response.
- **Options and rationales:**
  - **A.** Append `ping` to the active assistant text block because every SSE event contributes to message content. — Incorrect. A keepalive is not content authored by Claude.
  - **B.** Treat `ping` as the event that confirms the model has reached its final stop reason. — Incorrect. The stop reason arrives in message-level delta data, not a ping.
  - **C.** Discard all later content blocks after the first `ping` event because it closes the message. — Incorrect. A ping does not close the message or invalidate subsequent content.
  - **D.** Recognize `ping` as a keepalive event and do not render it as assistant-authored content. — Correct. Treat ping as a keepalive and keep it out of the transcript.
- **Final answer key:** D.
- **Explanation:** Streaming event streams may contain `ping` keepalives. They are transport/progress signals, not generated text or message completion; the UI should not append them to the user-visible transcript.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `streaming` — Streaming messages; Streaming messages: event types; error events; content block delta types; ping events; cumulative usage.; https://platform.claude.com/docs/en/build-with-claude/streaming
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0120 — `applications-integration` / `messages-api-mechanics`

- **Format:** multiple-response; difficulty: advanced.
- **Final revised question:** A stream contains both assistant text and a tool call. The parser currently routes every `content_block_delta` to the text renderer. Which TWO handling rules correct this defect? Select 2 responses.
- **Options and rationales:**
  - **A.** Treat every `content_block_delta` payload as user-visible text, regardless of the nested delta type. — Incorrect. Tool-input and thinking deltas are not user-visible text and have different semantics.
  - **B.** Parse every `input_json_delta` fragment immediately as a complete tool-input object. — Incorrect. Tool-input fragments may be partial and are not necessarily valid JSON individually.
  - **C.** Render `text_delta` content as incremental assistant text for its indexed content block. — Correct. The `text_delta` payload carries incremental text for its content block.
  - **D.** Accumulate `input_json_delta` partial JSON for the tool-use block and parse it after the block is complete. — Correct. Tool input arrives as partial JSON and should be accumulated until the block completes.
- **Final answer key:** C, D.
- **Explanation:** A `content_block_delta` is a wrapper for different delta types. Text blocks use `text_delta`; tool-use inputs use `input_json_delta` partial strings. The consumer must branch on delta type and assemble each block independently.
- **Objective mapping:** `applications-integration` / `messages-api-mechanics`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `streaming` — Streaming messages; Streaming messages: event types; error events; content block delta types; ping events; cumulative usage.; https://platform.claude.com/docs/en/build-with-claude/streaming
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0121 — `prompt-context-engineering` / `grounding-source-citation`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A retrieval application sends two source documents in one Messages request. It enables citations on the first document but omits the citations setting on the second. Which change is required for the request to use document citations correctly? Select 1 response.
- **Options and rationales:**
  - **A.** Set `citations.enabled=true` on each document; a request cannot mix documents with citations enabled and disabled. — Correct. The setting must be enabled for every document in the request.
  - **B.** Enable citations only on the last document because the setting applies backward to earlier documents. — Incorrect. Citation enablement is not inherited backward from the last document.
  - **C.** Move the citations setting to the top-level request and remove it from every document block. — Incorrect. The citations setting belongs on each document block, not only at the request root.
  - **D.** Leave the request unchanged; documents without the setting inherit citation support from the first document. — Incorrect. Documents do not implicitly inherit citation enablement from another block.
- **Final answer key:** A.
- **Explanation:** Anthropic requires `citations.enabled=true` on each document block when citations are used. A single request cannot mix documents with citations enabled and documents without citations enabled.
- **Objective mapping:** `prompt-context-engineering` / `grounding-source-citation`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `citations` — Citations; Citations: citation enablement; document indexing; citable source content and image limitations.; https://platform.claude.com/docs/en/build-with-claude/citations
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0122 — `prompt-context-engineering` / `grounding-source-citation`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A PDF evidence system wants a citation covering the second and third pages of a report. Which index convention should its renderer apply to the PDF citation range? Select 1 response.
- **Options and rationales:**
  - **A.** PDF page numbers are zero-indexed, and the end page is inclusive. — Incorrect. PDF page numbering is 1-indexed, not zero-indexed, and the end is exclusive.
  - **B.** PDF page numbers are one-indexed, and the end page number is exclusive. — Correct. Page numbers begin at 1 and the end page is exclusive.
  - **C.** PDF page numbers are character offsets measured from the start of the file. — Incorrect. Character offsets are used for plain-text citations, not PDF pages.
  - **D.** PDF page numbers are zero-indexed, and the end page number is exclusive. — Incorrect. The end-exclusive rule is right, but PDF page numbers are not zero-indexed.
- **Final answer key:** B.
- **Explanation:** PDF citation page numbers are 1-indexed and their end page is exclusive. A range starting at page 2 and ending at page 4 therefore refers to pages 2 and 3.
- **Objective mapping:** `prompt-context-engineering` / `grounding-source-citation`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `citations` — Citations; Citations: citation enablement; document indexing; citable source content and image limitations.; https://platform.claude.com/docs/en/build-with-claude/citations
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0123 — `prompt-context-engineering` / `grounding-source-citation`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A renderer receives a citation for a plain-text source with `start_char_index` and `end_char_index`. Which convention should it use to highlight the cited text accurately? Select 1 response.
- **Options and rationales:**
  - **A.** Treat both indices as one-based and include the character at the end index. — Incorrect. Character indices are zero-based and the end index is exclusive.
  - **B.** Interpret the values as PDF page numbers and convert them to page labels. — Incorrect. PDF citations use page-number ranges; plain-text citations use character offsets.
  - **C.** Treat character indices as zero-based offsets with an exclusive end index. — Correct. Use zero-based character offsets and exclude the end index.
  - **D.** Treat the end index as a token count and add it to the start index. — Incorrect. The API reports character positions, not token counts or range lengths.
- **Final answer key:** C.
- **Explanation:** Plain-text citation indices are zero-based character offsets with an exclusive end index. The renderer should use the range as a half-open interval, not as page numbers or token counts.
- **Objective mapping:** `prompt-context-engineering` / `grounding-source-citation`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `citations` — Citations; Citations: citation enablement; document indexing; citable source content and image limitations.; https://platform.claude.com/docs/en/build-with-claude/citations
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0124 — `prompt-context-engineering` / `grounding-source-citation`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A multi-turn request contains document content blocks in more than one message. A returned citation has `document_index: 2`. How should the application interpret that index? Select 1 response.
- **Options and rationales:**
  - **A.** It is the third page in the second PDF, using one-based document numbering. — Incorrect. A document index is not a PDF page number and is zero-based.
  - **B.** It is the third text block within the cited document. — Incorrect. A custom-content block index is a different citation coordinate.
  - **C.** It is the second message in the request, independent of document order. — Incorrect. The index is not a message index.
  - **D.** It identifies the third document content block in the request, using zero-based indexing across document blocks in all messages. — Correct. `document_index: 2` selects the third document content block in request order.
- **Final answer key:** D.
- **Explanation:** Document indices identify the source document among all document content blocks in the original request and are zero-indexed across the request, including across messages.
- **Objective mapping:** `prompt-context-engineering` / `grounding-source-citation`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `citations` — Citations; Citations: citation enablement; document indexing; citable source content and image limitations.; https://platform.claude.com/docs/en/build-with-claude/citations
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0125 — `prompt-context-engineering` / `grounding-source-citation`

- **Format:** multiple-response; difficulty: intermediate.
- **Final revised question:** A document-grounded assistant includes a source passage and also supplies a document title and descriptive context. Which TWO statements correctly describe what Claude can cite? Select 2 responses.
- **Options and rationales:**
  - **A.** Text inside the document `source` content can be cited. — Correct. The document source content is the citable evidence.
  - **B.** The `title` and `context` fields are passed to the model but are not themselves citable source content. — Correct. Title and context are explanatory metadata passed to the model, not citable text.
  - **C.** The title is always treated as the first source sentence and can be cited as evidence. — Incorrect. A title does not become a citable sentence merely because it labels the source.
  - **D.** The context field is inserted into the source text and receives character offsets automatically. — Incorrect. Context is not appended to source content or assigned citable character offsets.
- **Final answer key:** A, B.
- **Explanation:** The citations guide distinguishes source content from metadata: text inside `source` can be cited, while `title` and `context` are passed to the model but are not themselves citable. Put evidence in the source content when it must support a citation.
- **Objective mapping:** `prompt-context-engineering` / `grounding-source-citation`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `citations` — Citations; Citations: citation enablement; document indexing; citable source content and image limitations.; https://platform.claude.com/docs/en/build-with-claude/citations
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0126 — `prompt-context-engineering` / `grounding-source-citation`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A compliance report is a scanned PDF whose pages contain only images and no extractable text. The application requires Claude to return a citation for each factual claim. What limitation must the designer address? Select 1 response.
- **Options and rationales:**
  - **A.** Claude can analyze visual content, but it cannot cite images; provide extractable text or another textual evidence source for claims requiring citations. — Correct. Image content is not citable; provide extractable text or a separate text representation as evidence.
  - **B.** Set the PDF page range to zero-based values so that image pages become citable. — Incorrect. Changing index numbering does not make an image citable.
  - **C.** Enable citations on the PDF and the service will automatically OCR and cite every image region. — Incorrect. Enabling citations does not make image regions citable or guarantee OCR extraction.
  - **D.** Put the PDF filename in `title`; the title becomes the cited evidence when the source contains only images. — Incorrect. A title is metadata, not citable source evidence.
- **Final answer key:** A.
- **Explanation:** The citations documentation states that Claude can cite text but not images. A scanned PDF with no extractable text therefore cannot support image-region citations; the application must provide textual evidence if citations are required.
- **Objective mapping:** `prompt-context-engineering` / `grounding-source-citation`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `citations` — Citations; Citations: citation enablement; document indexing; citable source content and image limitations.; https://platform.claude.com/docs/en/build-with-claude/citations
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0127 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** An application needs Claude to return a JSON object to its caller and also needs a strict schema for the arguments of a function tool. Which parameter responsibility is correct? Select 1 response.
- **Options and rationales:**
  - **A.** Use `strict: true` on the tool to force the final assistant response into JSON, and use `output_config.format` to validate tool arguments. — Incorrect. This reverses the two responsibilities.
  - **B.** Use `output_config.format` to constrain the final response format, and `strict: true` on the tool to enforce the tool-input schema. — Correct. JSON output format constrains what Claude returns; strict tool use validates how Claude calls a tool.
  - **C.** Use `tool_choice` for JSON response validation and `max_tokens` to enforce required tool properties. — Incorrect. Tool choice selects tool-use behavior; max_tokens limits output length and does not enforce schema properties.
  - **D.** Use `citations.enabled` for final-response JSON and `strict: true` only to select which tool runs. — Incorrect. Citations and tool selection do not substitute for JSON output formatting.
- **Final answer key:** B.
- **Explanation:** JSON outputs and strict tool use address different contracts. `output_config.format` controls the assistant response format, while `strict: true` enforces the schema for tool names and input parameters.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0128 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A structured-output schema uses `oneOf` to describe three possible result shapes. The API rejects the schema with HTTP 400. Which change uses the documented supported schema subset? Select 1 response.
- **Options and rationales:**
  - **A.** Keep `oneOf` and set `strict: true` on the output format so the API accepts the exclusive union. — Incorrect. `strict: true` is for tool schemas and does not make unsupported `oneOf` valid in a structured-output schema.
  - **B.** Wrap `oneOf` inside another object property; nested placement makes the keyword supported. — Incorrect. Nesting the unsupported keyword does not make it supported.
  - **C.** Use `anyOf` instead of `oneOf`, while ensuring the alternatives and the rest of the schema meet the documented limitations. — Correct. The documented schema subset supports `anyOf` in supported positions and specifically lists `oneOf` as unsupported.
  - **D.** Remove `output_config.format` and rely on `tool_choice` to validate the final assistant response. — Incorrect. `tool_choice` controls tool selection, not validation of the assistant’s final response schema.
- **Final answer key:** C.
- **Explanation:** Anthropic lists `oneOf` among unsupported JSON Schema features and recommends `anyOf` instead. Replacing the keyword is necessary, but the resulting schema must still follow the remaining supported-feature restrictions.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0129 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** single-choice; difficulty: advanced.
- **Final revised question:** A single Messages request must return a strict JSON object through `output_config.format` and also enable document citations. The API rejects the request with HTTP 400. What incompatibility explains the failure? Select 1 response.
- **Options and rationales:**
  - **A.** Strict tool use cannot be enabled in a request that contains a user message. — Incorrect. Strict tool use is compatible with normal user messages and JSON output.
  - **B.** JSON outputs cannot be used with the Token Counting API, so the Messages request is rejected. — Incorrect. Token counting compatibility is separate from this Messages API request error.
  - **C.** PDF citations require `max_tokens` to be higher than the JSON schema size. — Incorrect. The documented incompatibility is structural, not an output-token threshold.
  - **D.** Citations and JSON outputs are incompatible in the same request because citation blocks conflict with strict JSON-schema output formatting. — Correct. Citations cannot be combined with `output_config.format` in the same request.
- **Final answer key:** D.
- **Explanation:** Anthropic explicitly lists citations as incompatible with JSON outputs. Citation blocks are interleaved with text, which conflicts with the strict JSON response format; the API returns HTTP 400 when citations are enabled with `output_config.format`.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
  - `citations` — Citations; Citations: citation enablement; document indexing; citable source content and image limitations.; https://platform.claude.com/docs/en/build-with-claude/citations
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0130 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** multiple-response; difficulty: intermediate.
- **Final revised question:** A request uses strict tool schemas and a structured JSON output schema. The team wants to stay within the documented explicit grammar limits. Which TWO statements are correct? Select 2 responses.
- **Options and rationales:**
  - **A.** A request can contain at most 20 tools with `strict: true`; non-strict tools do not count toward this limit. — Correct. The documented strict-tools-per-request limit is 20; non-strict tools are excluded from that count.
  - **B.** Each strict tool may contain up to 24 optional parameters independently, with no request-wide total. — Incorrect. The optional-parameter ceiling is a combined request-level total, not a separate allowance for each tool.
  - **C.** The total number of optional parameters across all strict tool schemas and JSON output schemas is limited to 24. — Correct. The 24 optional parameters are counted across all strict tool schemas and the JSON output schema in the request.
  - **D.** Increasing `max_tokens` raises the compiled-grammar limit when the schema exceeds these counts. — Incorrect. `max_tokens` controls generated output length and does not raise compiled grammar limits.
- **Final answer key:** A, C.
- **Explanation:** Anthropic documents an explicit maximum of 20 strict tools per request and 24 optional parameters in total across all strict tool schemas and JSON output schemas. Non-strict tools do not count toward the strict-tool limit. `max_tokens` does not change the grammar limits.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0131 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** single-choice; difficulty: advanced.
- **Final revised question:** A reporting API must return a dictionary whose keys are not known until runtime. Its JSON output schema currently uses an object with arbitrary additional properties, which the structured-output API does not support. What schema design should the team use? Select 1 response.
- **Options and rationales:**
  - **A.** Represent the dictionary as an array of objects, each with explicit `key` and `value` fields. — Correct. A key/value array makes each dynamic key an explicit data value within a supported schema.
  - **B.** Set `additionalProperties` to `true` and assume strict structured outputs will preserve arbitrary keys. — Incorrect. `additionalProperties: true` is unsupported for structured outputs.
  - **C.** Use a recursive schema so every unknown key can introduce another object level. — Incorrect. Recursive schemas are unsupported and do not solve arbitrary object keys.
  - **D.** Remove the schema and parse the output as plain text without validation. — Incorrect. Removing the schema discards the requested machine-readable contract rather than redesigning it.
- **Final answer key:** A.
- **Explanation:** Structured outputs require `additionalProperties: false` for objects and do not support arbitrary-key maps. Anthropic recommends representing an unknown-key map as an array of objects containing explicit `key` and `value` fields.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0132 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** single-choice; difficulty: advanced.
- **Final revised question:** A Python application uses the SDK’s Pydantic parsing helper with a schema containing a numeric `minimum` constraint. The team wants to know whether the server enforces that constraint directly. Which explanation is accurate? Select 1 response.
- **Options and rationales:**
  - **A.** The API enforces every JSON Schema keyword exactly as written, including all numeric constraints. — Incorrect. Numeric constraints such as `minimum` and `maximum` are not supported directly by the structured-output schema grammar.
  - **B.** The helper may simplify unsupported constraints in the schema sent to Claude, then validate the response against the original schema in application code. — Correct. The helper simplifies the transmitted schema and can re-validate the original constraints after receiving the response.
  - **C.** The SDK silently removes the constraint and never checks the returned value again. — Incorrect. The documented helper validation step checks the returned data against the original schema when it validates responses.
  - **D.** The `minimum` constraint is enforced by setting `tool_choice` to `auto`. — Incorrect. `tool_choice` selects tool-use behavior and does not enforce JSON Schema numeric constraints.
- **Final answer key:** B.
- **Explanation:** Anthropic’s structured-output documentation explains that SDK helpers can remove unsupported constraints such as `minimum` from the schema sent to the API, add them to field descriptions, and validate the result against the original schema afterward. The application-side validation remains important.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0133 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A service sees extra latency on the first request after deploying a new structured-output schema; later requests with the same schema are faster. Which platform behavior best explains this pattern? Select 1 response.
- **Options and rationales:**
  - **A.** The first request is always retried twice before structured outputs become active. — Incorrect. The documented latency comes from grammar compilation, not a required retry sequence.
  - **B.** Claude downloads the full source application before validating each response. — Incorrect. Application source download is not part of the structured-output request path.
  - **C.** The schema grammar is compiled on first use and the compiled artifact is cached for up to 24 hours from last use. — Correct. The first-use grammar compilation and 24-hour cache explain the warm/cold latency difference.
  - **D.** The first request disables prompt caching permanently for the organization. — Incorrect. This is not an organization-wide permanent prompt-cache setting.
- **Final answer key:** C.
- **Explanation:** Structured outputs use compiled grammar artifacts. The first request for a schema can have additional compilation latency; compiled grammars are cached for 24 hours from last use, improving subsequent requests.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0134 — `prompt-context-engineering` / `structured-output-defensive-parsing`

- **Format:** single-choice; difficulty: advanced.
- **Final revised question:** A team submits an `output_config.format` schema with `minimum`, `maximum`, and `maxLength` constraints and receives HTTP 400. The application must still enforce those business limits. What is the sound correction? Select 1 response.
- **Options and rationales:**
  - **A.** Move the constraints into the tool description and assume the model will always obey them without validation. — Incorrect. Descriptions alone do not enforce the business constraints deterministically.
  - **B.** Replace the schema with an unrestricted object and accept any response as valid. — Incorrect. An unrestricted schema removes the contract and still requires defensive validation.
  - **C.** Keep the unsupported keywords and increase `max_tokens` until the server accepts the schema. — Incorrect. Increasing the output budget does not make unsupported schema keywords valid.
  - **D.** Use supported schema features for generation and enforce unsupported numeric/string limits with application-side validation. — Correct. Use the supported schema subset and validate the original business constraints in application code.
- **Final answer key:** D.
- **Explanation:** The structured-output documentation lists numeric constraints and string length constraints among unsupported JSON Schema features; unsupported features can produce HTTP 400. Preserve the business rules with application-side validation instead of relying on unsupported server grammar keywords.
- **Objective mapping:** `prompt-context-engineering` / `structured-output-defensive-parsing`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `structured-outputs` — Structured outputs; Structured outputs: format and strict tool use; JSON Schema limitations; grammar explicit limits; cache behavior; feature compatibility.; https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0135 — `applications-integration` / `integration-resilience`

- **Format:** multiple-response; difficulty: advanced.
- **Final revised question:** A document service needs to revise an uploaded source file and later clean up obsolete files. Which TWO Files API lifecycle statements should its implementation follow? Select 2 responses.
- **Options and rationales:**
  - **A.** An uploaded file cannot be modified or renamed; upload a replacement file to change its content. — Correct. The API does not support editing or renaming an uploaded file; upload a new object to change its contents.
  - **B.** A deleted Files API object can be restored by reusing its previous `file_id`. — Incorrect. Deleted Files API resources cannot be recovered by reusing the old identifier.
  - **C.** Uploading a replacement automatically rewrites every existing reference to the old `file_id`. — Incorrect. A new upload receives its own file ID; existing references are not automatically rewritten.
  - **D.** A deleted file cannot be recovered, so preserve any required source copy before deleting it. — Correct. Deletion is irreversible, so retain a source copy when future recovery is required.
- **Final answer key:** A, D.
- **Explanation:** Files API uploads are immutable: the content cannot be modified or renamed after upload, so changes require a new upload and deletion of the old file. Deleted files cannot be recovered, so the application must preserve any source copy it still needs.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `files-api` — Files API; Files API: supported formats; file references; document/image/container_upload content blocks; upload lifecycle.; https://platform.claude.com/docs/en/build-with-claude/files
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0136 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A user asks the application to download the original PDF that the user previously uploaded to the Files API. The application receives a not-downloadable response. Which behavior matches the documented API boundary? Select 1 response.
- **Options and rationales:**
  - **A.** Uploaded files cannot be downloaded through the Files API; only files generated by Skills or the code-execution tool are downloadable. — Correct. Uploaded source files cannot be downloaded back through this API; generated tool outputs can be.
  - **B.** The application must add `citations.enabled=true` to make the original uploaded PDF downloadable. — Incorrect. Citation configuration controls source citations and does not change file download permissions.
  - **C.** The application should use the file ID as a download URL because all uploaded file IDs are public links. — Incorrect. A `file_id` is not a public download URL and does not make an uploaded file downloadable.
  - **D.** The application should request the file through an `image` content block and then download the original bytes from the response. — Incorrect. Referencing the file as image content does not grant download access to the original upload.
- **Final answer key:** A.
- **Explanation:** The Files API documentation distinguishes user uploads from generated outputs: uploaded files have `downloadable: false`, while files created by Skills or the code-execution tool can be downloaded. The application should retain its own original file when it needs a user-downloadable copy.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `files-api` — Files API; Files API: supported formats; file references; document/image/container_upload content blocks; upload lifecycle.; https://platform.claude.com/docs/en/build-with-claude/files
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0137 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A retention policy requires an uploaded reference file to expire automatically after 30 days. Which `expires_in_seconds` value is within the documented Files API range and represents that period? Select 1 response.
- **Options and rationales:**
  - **A.** `1800`, because the minimum supported lifetime is 30 minutes. — Incorrect. 1,800 seconds is below the documented one-hour minimum.
  - **B.** `2592000`, because 30 days is 30 × 24 × 60 × 60 seconds. — Correct. 2,592,000 seconds equals 30 days and is within the supported one-hour-to-90-day range.
  - **C.** `8640000`, because the maximum supported lifetime is 100 days. — Incorrect. 8,640,000 seconds is 100 days, above the documented 90-day maximum.
  - **D.** `0`, because zero selects the default 30-day expiration. — Incorrect. Zero is below the supported minimum and does not select a 30-day default.
- **Final answer key:** B.
- **Explanation:** The Files API accepts `expires_in_seconds` values from 3,600 seconds (one hour) through 7,776,000 seconds (90 days). Thirty days is 2,592,000 seconds, which falls within that range.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `files-api` — Files API; Files API: supported formats; file references; document/image/container_upload content blocks; upload lifecycle.; https://platform.claude.com/docs/en/build-with-claude/files
  - `files-api-api-reference` — Files API reference — Claude Platform Docs; Relevant official documentation subsection.; https://platform.claude.com/docs/en/api/files
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0138 — `applications-integration` / `integration-resilience`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** A user uploads a JPEG photograph of a damaged component. The Messages request references the `file_id` in a `document` block and receives HTTP 400 for an invalid file type. What should the application change? Select 1 response.
- **Options and rationales:**
  - **A.** Convert the JPEG to plain text and use a `document` block because all user uploads are documents. — Incorrect. A JPEG is supported as image content; converting it to text is not required for image analysis.
  - **B.** Keep the `document` block but change the filename to end in `.pdf`. — Incorrect. Renaming a JPEG does not convert it into a PDF or make it valid in a document block.
  - **C.** Reference the uploaded JPEG in an `image` content block rather than a `document` block. — Correct. Use an `image` block for the supported JPEG image file.
  - **D.** Use a `container_upload` block because all binary files must be sent to code execution. — Incorrect. `container_upload` is for code-execution inputs, not the normal image-understanding path.
- **Final answer key:** C.
- **Explanation:** The Files API type table maps supported image MIME types such as JPEG to an `image` content block. A file type/content-block mismatch produces an invalid file type error; the request must use the correct block type.
- **Objective mapping:** `applications-integration` / `integration-resilience`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `files-api` — Files API; Files API: supported formats; file references; document/image/container_upload content blocks; upload lifecycle.; https://platform.claude.com/docs/en/build-with-claude/files
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0139 — `applications-integration` / `configuration-sdlc`

- **Format:** single-choice; difficulty: intermediate.
- **Final revised question:** An administrator publishes a managed-settings change through the claude.ai organization console. A running Claude Code session does not reflect the change immediately. Which expectation matches the documented behavior? Select 1 response.
- **Options and rationales:**
  - **A.** Console-delivered managed settings are applied synchronously at the exact moment the administrator saves the file. — Incorrect. The documentation explicitly says managed settings delivered by MDM or the console reach running sessions on a schedule rather than on save.
  - **B.** Managed settings delivered by MDM or the claude.ai console reach running sessions on their documented delivery schedule, not necessarily at the moment of publication. — Correct. Managed-setting propagation to running sessions follows the documented delivery schedule.
  - **C.** Managed settings are ignored while a Claude Code session is running and can only be loaded from `.claude/settings.json` in the next repository clone. — Incorrect. Managed settings are an organization-controlled scope, not limited to committed project settings.
  - **D.** Every managed-settings change requires a full application reinstall before Claude Code can read it. — Incorrect. The documentation does not require reinstalling Claude Code for ordinary managed-setting updates.
- **Final answer key:** B.
- **Explanation:** Claude Code documents that managed settings delivered by MDM or the claude.ai console reach a running session on a schedule rather than immediately on save. Some keys are read only at session start, so administrators should consult the delivery/apply behavior for the source and key, then verify the active source with `/status`.
- **Objective mapping:** `applications-integration` / `configuration-sdlc`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `code-settings` — Settings files and precedence; Claude Code settings: local/shared/managed scopes; settings in cloud sessions; managed settings delivery schedule.; https://code.claude.com/docs/en/settings
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.

### exam-0140 — `applications-integration` / `configuration-sdlc`

- **Format:** multiple-response; difficulty: advanced.
- **Final revised question:** An organization must enforce a policy on its managed developer machines and in Claude Code cloud sessions. Which TWO deployment channels correspond to those environments? Select 2 responses.
- **Options and rationales:**
  - **A.** Use each developer’s `~/.claude/settings.json` as the organization-wide source for every cloud session. — Incorrect. User settings are machine-local and do not reach cloud sessions or other developers.
  - **B.** Deploy managed settings or MDM policy to the organization-managed developer machines. — Correct. Managed settings files or MDM policies are the organization-managed channel for local developer machines.
  - **C.** Use server-managed settings from the claude.ai organization console for Claude Code cloud sessions. — Correct. The settings documentation identifies server-managed settings from the claude.ai console as the managed-settings channel that reaches cloud sessions.
  - **D.** Put the organization policy only in `.claude/settings.local.json`, which is automatically copied to every cloud clone. — Incorrect. Project-local settings stay on the originating machine and are not copied into a cloud clone.
- **Final answer key:** B, C.
- **Explanation:** Claude Code distinguishes local managed policy from cloud-session policy. Managed settings deployed through a managed-settings file or MDM apply on organization-managed developer machines. Only server-managed settings delivered from the claude.ai console reach cloud sessions; ordinary user and local project settings do not.
- **Objective mapping:** `applications-integration` / `configuration-sdlc`.
- **Verified source evidence:**
  - `exam-guide-v1-1` — Claude Certified Developer – Foundations Exam Guide, version 1.1; Exam Guide v1.1, Domain 2: Applications and Integration; Integration Resilience and Configuration/SDLC Integration.; https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
  - `code-settings` — Settings files and precedence; Claude Code settings: local/shared/managed scopes; settings in cloud sessions; managed settings delivery schedule.; https://code.claude.com/docs/en/settings
- **Disposition:** First-pass review and collection repair complete; post-revision independent blind verification pending; `mockEligible=false`.
