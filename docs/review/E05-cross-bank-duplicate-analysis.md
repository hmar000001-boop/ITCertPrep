# E05 cross-bank duplicate and overlap analysis — 2026-11-27

**Scope:** 40 final E05 revised question records (`exam-0101`–`exam-0140`) compared with all 457 exam-practice records in the current collection, including the retained `ccd-v11-exam-####` mock-bank items. The calculation uses TF-IDF word and bigram cosine similarity over the stem plus answer-option text. Similarity is a triage signal only; it is not a semantic duplicate verdict and must not be used as an automatic pass/fail gate.

## Findings

- No exact duplicate stem was found in the final E05 records during the manual source/competency review.
- The last full-bank pass includes both provisional `exam-####` records and the 140 retained `ccd-v11-exam-####` items; this is broader than the earlier same-prefix check.
- The full-bank scan found that the earlier E05 `exam-0106` retry-after draft duplicated a legacy mock item (`ccd-v11-exam-0120`, pre-repair lexical similarity 0.313). That draft was replaced with request-id diagnostic correlation; the final version no longer tests retry-after behavior.
- The highest E05-to-any-other-exam-item similarity was 0.315 between `exam-0139` and `exam-0140`. They are intentionally retained as distinct: managed-settings propagation timing versus deployment channel by environment.
- The most similar E05 file/citation/streaming pairs were manually reviewed because shared technical vocabulary is expected within Domain 2.
- No E05 question was promoted because similarity review does not replace technical verification, answer-key checking, explanation assessment, objective mapping or independent blind verification.

## Manually reviewed high-similarity pairs

| Pair | Cosine similarity | Distinction retained |
|---|---:|---|
| `exam-0101` / `exam-0106` | 0.039 | Both are integration-error scenarios but test different diagnostic tasks: stop and escalate an enforced spend cap versus capture the request-id for a rejected API call. |
| `exam-0103` / `exam-0110` | 0.186 | Both contain authentication-related status language, but 0103 diagnoses the explicit browser-origin CORS restriction while 0110 distinguishes authentication (401) from permission (403) mapping. |
| `exam-0102` / `ccd-v11-exam-0031` | 0.043 | The pre-release HTTP 400 unchanged-request retry draft overlapped the legacy mock item and was replaced with the mandatory anthropic-version request-header requirement. |
| `exam-0106` / `ccd-v11-exam-0120` | 0.094 | The pre-release retry-after draft duplicated the legacy mock retry rule and was replaced; the final question tests request-id capture for diagnostics, not retry timing. |
| `exam-0107` / `exam-0138` | 0.251 | Both use file ingestion language, but 0107 tests DOCX conversion to text while 0138 tests a JPEG image content block. |
| `exam-0108` / `exam-0138` | 0.263 | Both are Files API references but use different content-block types and modalities: CSV for code execution/container upload versus JPEG as image input. |
| `exam-0114` / `exam-0115` | 0.210 | Adjacent token-counting items deliberately split interpretation of returned input_tokens from request construction that includes system instructions and tool definitions. |
| `exam-0122` / `exam-0123` | 0.286 | PDF citation page ranges and plain-text character offsets are distinct indexing conventions. |
| `exam-0127` / `exam-0128` | 0.159 | Structured-output items test separate capabilities: parameter roles (output JSON versus strict tool schema) versus JSON Schema union support (anyOf instead of oneOf). |
| `exam-0127` / `exam-0130` | 0.125 | One tests parameter responsibilities; the other tests explicit grammar limits for strict tools and structured JSON schemas. |
| `exam-0139` / `exam-0140` | 0.315 | One tests managed-settings propagation timing; the other tests deployment channel selection for managed local machines versus cloud sessions. |

## Top nearest neighbours by E05 item

| E05 question | Nearest other exam item | Similarity |
|---|---|---:|
| `exam-0101` | `ccd-v11-exam-0120` | 0.120 |
| `exam-0102` | `exam-0282` | 0.150 |
| `exam-0103` | `exam-0110` | 0.186 |
| `exam-0104` | `exam-0057` | 0.163 |
| `exam-0105` | `exam-0135` | 0.145 |
| `exam-0106` | `ccd-v11-exam-0032` | 0.159 |
| `exam-0107` | `exam-0138` | 0.251 |
| `exam-0108` | `exam-0138` | 0.263 |
| `exam-0109` | `exam-0296` | 0.122 |
| `exam-0110` | `exam-0166` | 0.202 |
| `exam-0111` | `exam-0112` | 0.155 |
| `exam-0112` | `exam-0111` | 0.155 |
| `exam-0113` | `exam-0079` | 0.114 |
| `exam-0114` | `ccd-v11-exam-0056` | 0.226 |
| `exam-0115` | `exam-0114` | 0.210 |
| `exam-0116` | `exam-0118` | 0.172 |
| `exam-0117` | `exam-0120` | 0.204 |
| `exam-0118` | `exam-0116` | 0.172 |
| `exam-0119` | `exam-0116` | 0.171 |
| `exam-0120` | `exam-0117` | 0.204 |
| `exam-0121` | `exam-0129` | 0.197 |
| `exam-0122` | `exam-0123` | 0.286 |
| `exam-0123` | `exam-0122` | 0.286 |
| `exam-0124` | `ccd-v11-exam-0021` | 0.163 |
| `exam-0125` | `exam-0126` | 0.156 |
| `exam-0126` | `exam-0122` | 0.161 |
| `exam-0127` | `exam-0080` | 0.223 |
| `exam-0128` | `exam-0127` | 0.159 |
| `exam-0129` | `exam-0121` | 0.197 |
| `exam-0130` | `exam-0127` | 0.125 |
| `exam-0131` | `ccd-v11-exam-0023` | 0.139 |
| `exam-0132` | `exam-0134` | 0.135 |
| `exam-0133` | `exam-0130` | 0.105 |
| `exam-0134` | `exam-0132` | 0.135 |
| `exam-0135` | `exam-0024` | 0.164 |
| `exam-0136` | `exam-0024` | 0.173 |
| `exam-0137` | `exam-0136` | 0.052 |
| `exam-0138` | `exam-0108` | 0.263 |
| `exam-0139` | `exam-0140` | 0.315 |
| `exam-0140` | `exam-0139` | 0.315 |

## Interpretation

- Several pairs share domain vocabulary but test different decisions. Examples: 401/403 status classification versus the named browser CORS restriction; DOCX-to-text conversion versus CSV code-execution input and JPEG image input; citation page indexes versus character offsets; and structured-output parameter selection versus schema subset/grammar limits.
- The paired token-counting items and paired managed-settings items are intentionally sequenced to assess adjacent but non-identical skills. Their independent reviewer should confirm the stem and key are separable without seeing the owner key.
- Revisit a pair only if blind verification reveals that the same rule is being recalled to answer both questions, or the distractors make the intended distinction ambiguous.

**Method limitation:** lexical similarity can miss paraphrased duplicates and overstate similarity for questions that share API terminology. A human competency-level comparison remains required at final bank validation.
