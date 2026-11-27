# CCDV-F v1.2 — individual review progress and Expo SDK 57 CI correction

**Date:** 2026-11-27  
**Target:** Claude Certified Developer – Foundations (CCDV-F), Exam Guide v1.1 effective 2026-12-07 only  
**Scope:** 1,219 provisional questions and the Expo SDK 57 app dependency graph

## 1. Individual-review execution plan

The review is not a bulk rewrite or an LLM-only vote. Every legacy question receives a row-level, source-backed verdict, and the original v1.2 JSON remains unchanged until a correction is independently verified and adjudicated.

### Review population

| Track | Provisional questions | Batch size | First-pass batches |
|---|---:|---:|---:|
| Exam practice | 317 | 25 | E01–E13 (last batch smaller) |
| Knowledge checks | 902 | 25 | K01–K37 (last batch smaller) |
| **Total** | **1,219** | | **50 batches** |

The high-risk P00 triage is an additional priority overlay, not an additional population. It overlaps with the normal sequence on `exam-0010` and must not be double-counted.

### Per-question protocol

1. **Freeze the item.** Record original ID, prompt, options, key, explanation, source IDs and objective mapping. Keep immutable baseline/hash for audit.
2. **Check the official blueprint objective.** Match it to one exact December guide skill. A true fact outside the skill is not automatically a good certification item.
3. **Open the technical source.** Use current official Anthropic product documentation or official MCP specification. Record the relevant section/anchor and what it establishes. The exam guide is for scope, weights and item format, not a substitute for technical evidence.
4. **Solve independently before reading the key.** Write down the answer implied by the stem, then compare it with every keyed response.
5. **Audit every option.** For multiple-response items, validate each keyed response separately and confirm exactly N options answer the stem. A generally true statement is not necessarily a correct answer to this scenario.
6. **Audit the stem.** Confirm the facts are sufficient, the decision is realistic, scope/version is explicit, and the prompt does not disclose the answer.
7. **Audit distractors.** Each wrong option should represent a plausible misconception at the same decision level; reject generic filler, unrelated alternatives, double negatives and two defensible answers.
8. **Audit the explanation.** State why the key is right, why tempting alternatives are wrong, and the technical boundary/limitation. Do not merely repeat the key.
9. **Cross-check the bank.** Detect exact/near duplicates, contradicting keys, repeated stems, option-pattern clues and conflicts with other questions.
10. **Stage, do not silently edit.** Produce an original-to-revised diff, source mapping, rationale and disposition. The content JSON is updated only after independent verification and adjudication.

### Two-pass quality gates

| Gate | Exam-practice questions | Knowledge checks |
|---|---|---|
| Mechanical integrity | Unique ID, valid objective/source, option IDs, correct key count, explicit `Select N responses` | Same data/source integrity; question checks one lesson objective |
| Technical truth | Every technical assertion and precondition checked against current official source | Same source-first technical check |
| Objective alignment | One primary December skill; avoid overfitting to vocabulary | One lesson outcome aligned to a skill |
| Item quality | Scenario, sufficient data, defensible single/N-best key, plausible distractors | Clear misconception-targeting recall/application check |
| Explanation | Explain key and tempting alternatives | Teach concept, boundary and why distractors are wrong |
| Independent verification | Second reviewer reopens sources and solves blind | Same independent source-first pass |
| Release | Adjudication complete, no blocking defect, all automated checks pass | Mark verified learning content separately; never auto-promote to exam pool |

A second model or same-reviewer re-read is not treated as an independent reviewer. Where a genuinely separate reviewer is unavailable, the record stays pending and is not promoted. This is particularly important for security, credential handling, permissions, multiple-response keys, SDK flags and version-sensitive API claims.

The official exam guide does not prescribe a universal word-count target or an official beginner/intermediate/advanced distribution. Those are editorial labels only and will not be represented as Anthropic exam rules.

### Execution order and release criteria

1. P00 high-risk security/API items (priority overlay).
2. E01–E13: all 317 provisional exam questions, in 25-item batches.
3. Independent blind review and adjudication for every E batch.
4. K01–K37: all 902 knowledge checks, by objective and learning purpose.
5. Cross-bank source freshness, duplicate/conflicting-key and objective-coverage audit.
6. Only then consider `mockEligible=true` for an item that passed both passes. Preserve all retired/replaced IDs and diffs for provenance.

## 2. Review progress as of 2026-11-27

| Measure | Status |
|---|---:|
| P00 first-pass records | 11 / 11 |
| E01 first-pass records | 25 / 25 |
| E02 first-pass records | 25 / 25 |
| Unique IDs first-pass reviewed (P00 ∪ E01 ∪ E02) | **60 / 1,219** |
| Remaining first-pass queue | **1,159** |
| Independent verifications | 0 |
| Questions promoted from provisional pool | 0 |
| Provisional questions edited in the live JSON | 0 |

P00 and E01 overlap at `exam-0010`; E02 (`exam-0026`–`exam-0050`) is disjoint, so the unique count is 60, not 61. All 60 remain `legacy-provisional`, `mockEligible=false`, and `independent_verification=PENDING`.

### E02 first-pass result

E02 is complete, 25/25 items individually reviewed. It found:

- `exam-0031`: critical incorrect security claim that `allowed_tools` is an exclusive allowlist. Official permissions docs say unlisted tools remain available and are evaluated by permission mode; `disallowed_tools` removes tools/matching calls.
- `exam-0032`–`exam-0034`: false attribution that the December guide names PydanticAI, Strands and/or LangGraph. The current guide does not name those frameworks in Domain 1; retire/repurpose the family.
- `exam-0028`/`exam-0029`: near-duplicate budget questions. `max_budget_usd` ends a run with a terminal budget error, but the official Cookbook warns spend can already have exceeded the budget.
- `exam-0040`, `exam-0045`, `exam-0050`: multiple-response items with one keyed option that does not answer the stem.
- `exam-0042`: incomplete answer to what an app must do after `stop_reason: tool_use`; the full client contract includes executing the tool, preserving assistant content, returning matching `tool_result` blocks and continuing.
- Objective remapping is required for Messages API mechanics (`exam-0035`, `exam-0037`, `exam-0042`, `exam-0044`), tool design/response shaping (`exam-0036`), and long-running context management (`exam-0039`).
- Duplicate/overlap families were logged for spend budget, unsupported framework-name attribution, `end_turn` termination and memory.

The complete question-by-question report is in `docs/review/CCDV-F-v1.2-batch-E02-first-pass-review.md`. The tracker records a verdict, evidence note and disposition for each E02 item. No live question has been edited or promoted.

### Next batch

E03 is the next first-pass batch: `exam-0051`–`exam-0075`. The independent blind verification queue must also cover E01 and E02 before any of those items can be promoted.

## 3. CI failure analysis

### Exact cause in the supplied log

The log is an Expo SDK 57 / React Native 0.86.3 project that has allowed npm to construct an incompatible optional-peer graph:

- `expo@57.0.34` requires `@expo/cli ^57.0.35`.
- The resolved CLI/router peer graph pulled `expo-router@58.0.33` and `@expo/ui@58.0.30`.
- That SDK 58 peer graph selected `react-native-reanimated@4.8.0` and `react-native-worklets@0.14.0`.
- Reanimated 4.8.0 requires React Native 0.87–0.89, but the app uses React Native 0.86.3. Worklets 0.14.0 is also outside the SDK 57 Expo modules-core peer range printed in the error.

This was not solved in the earlier v1.2 ZIP because the ZIP still carried ranged SDK package declarations and omitted the direct package pins/overrides. The corrected manifest is now included in the new patch and complete-project archives.

### Manifest pins and overrides

The project is explicitly held on SDK 57:

| Package | Exact pin |
|---|---:|
| `expo` | `57.0.34` |
| `@expo/cli` | `57.0.35` |
| `expo-router` | `57.0.32` |
| `@expo/ui` | `57.0.26` |
| `react-native` | `0.86.3` |
| `react-native-reanimated` | `4.5.1` |
| `react-native-worklets` | `0.10.1` |

The direct app dependencies and `overrides` prevent npm from satisfying SDK 57's optional peer relationships with SDK 58 router/UI/animation packages. Expo's SDK 57 changelog describes the SDK's RN 0.86 target and bundled Reanimated 4.3–4.5 / Worklets 0.8–0.10 generation. The selected 4.5.1 / 0.10.1 pair is within that generation. See [Expo SDK 57 changelog](https://expo.dev/changelog/sdk-57) and [SDK reference](https://docs.expo.dev/versions/latest/).

No `--force`, `--legacy-peer-deps` or disabled peer-check setting is used. `.npmrc` keeps `strict-peer-deps=true`.

### CI installation steps

1. CI checks the exact manifest and override contract before registry access.
2. If no lockfile exists, CI generates `package-lock.json` using strict peer resolution.
3. `npm ci --strict-peer-deps` installs only from that generated/committed lock.
4. The lockfile verifier checks every installed occurrence of the guarded packages, and `npm ls` prints the resolved tree.
5. CI uploads the generated lockfile artifact. After a successful first online resolution, download that artifact and commit `package-lock.json` to the repository. Subsequent runs then use the committed lock and skip dynamic lock generation.

The new lockfile verifier additionally checks lockfile version 3, root dependency pins and all nested resolved occurrences for the guarded package set.

## 4. Validation actually completed in this environment

| Check | Result |
|---|---|
| `python scripts/verify_sdk57_dependency_tree.py --manifest` | PASS |
| Synthetic lockfile verifier test (temporary lock; removed afterward) | PASS |
| `python scripts/validate_collection.py ...json` | PASS — 1,383 records, 8 domains, 24 objectives, 140 mock-eligible and 1,219 provisional |
| `python scripts/test_sqlite_schema.py` | PASS — SQLite v6 and migrations v3→v4→v5→v6 |
| CI YAML parsing | PASS |
| Real online `npm install --package-lock-only` | NOT RUN — npm registry access unavailable here |
| Real `npm ci --strict-peer-deps` | NOT RUN — requires online registry/real lockfile |
| Expo Doctor, TypeScript semantic typecheck, Jest, Android APK | NOT RUN — require installed dependencies / Android build toolchain |

**Important:** the static and synthetic checks do not prove the remote npm dependency resolution is green. The corrected root pins/overrides specifically address the incompatible package versions visible in the user's latest log, but the definitive confirmation is the next GitHub Actions run using this corrected ZIP.

## 5. Files changed in this delivery

- `package.json`: exact SDK 57 pins, `@expo/ui` direct dependency, SDK 57 peer overrides, npm toolchain declaration.
- `.npmrc`: strict peer dependency checking.
- `.github/workflows/ci.yml`: pinned Node/npm/Python, strict lock generation/install, package graph verification, lock artifact upload and downstream checks.
- `scripts/verify_sdk57_dependency_tree.py`: validates exact manifest pins, overrides, lock root and every nested resolved version.
- `docs/ci/expo-sdk57-dependency-alignment.md`: diagnosis and post-CI lockfile instructions.
- `docs/review/*`: baseline, tracker, plan, status and first-pass reports for P00/E01/E02.

The certification collection JSON itself was not edited as part of E02 first-pass review.
