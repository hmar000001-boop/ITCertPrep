# TypeScript strict-check correction — 2026-11-27

## Reported failure

GitHub Actions `npm run typecheck` reported:

- `importCategory.ts`: reducer accumulator inferred as `unknown` while counting skill objectives from `unknown[]`.
- `importCategory.test.ts`: JSON fixture import did not provide a contextual structural type for option callbacks; `Object.values()` results were consequently inferred too weakly for numeric comparisons.

## Corrections

1. Added an explicit `number` type argument to the skill-objective count reducer.
2. Bound the imported JSON fixture to `CategoryContent` through an `unknown` boundary, since JSON module typing varies with TypeScript/module-resolution settings.
3. Explicitly typed the exam and learning question arrays as `ContentQuestion[]` and the option callback as `ContentOption`.
4. Added explicit `Record<string, number>` reducer result types and numeric callback annotations for `Object.values()` comparisons.
5. Replaced an unsafe optional `sourceRefs[0]` dereference in the test with a fixture-presence guard and a descriptive error.

No compiler strictness was weakened. No `any` type was introduced to suppress these errors. No runtime import or exam-selection logic was changed.

## Verification

- Focused strict TypeScript compilation of `importCategory.ts`, `importCategory.test.ts`, `mockExamProfiles.ts`, and `types/content.ts`: passed using the available TypeScript 5.8.3 compiler and minimal ambient declarations for external Expo/Jest modules.
- Official collection validator: passed (1,383 questions; 8 domains; 24 objectives; 1,219 legacy provisional questions excluded from mock eligibility).
- SQLite schema v6 and v3→v4→v5→v6 migration smoke test: passed.

The full project `npm run typecheck` was not run locally because project dependencies could not be installed in this environment. It remains a required GitHub Actions verification after applying this patch. The CI workflow and dependency manifest are unchanged by this type-only fix.
