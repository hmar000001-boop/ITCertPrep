# Typecheck fix: blueprint fields inferred as `never`

Date: 2026-11-27
Target blueprint: CCDV-F v1.1, effective 2026-12-07

## Reported CI diagnostics

The category root screen failed on `guideVersion`, `effectiveFrom`, `examItems`, and `durationMinutes`. The Mock Exams screen failed on `mockExamNote`.

## Root cause

Both components initialized `let blueprint = null` and then asserted `JSON.parse(...) as typeof blueprint`. In that flow position, `typeof blueprint` was narrowed to `null`; optional property access therefore became an access on `never`.

## Changes

1. Added `src/features/content/blueprint.ts`.
   - Exposes `parseExamBlueprintJson(json): ExamBlueprint | null`.
   - Parses JSON into `unknown`.
   - Checks the required CCDV-F blueprint fields and the two-number scaled-score range.
   - Returns `null` for empty, malformed, or incomplete data.
2. Updated `src/app/category/[categoryId].tsx` to use the shared parser.
3. Updated `src/app/category/[categoryId]/mock-exams.tsx` to use the shared parser.
4. Added `src/features/content/blueprint.test.ts` for the bundled December guide and malformed/incomplete cases.

No `any` escape, non-null assertion, `@ts-ignore`, compiler exclusion, or relaxed strictness setting was introduced.

## Validation performed

- Strict compile of `src/types/content.ts`, `src/features/content/blueprint.ts`, and `blueprint.test.ts`, using local Jest ambient declarations: passed.
- Runtime parser validation against the bundled December blueprint: passed.
- Eight malformed/incomplete input cases rejected: passed.
- Full collection validator: passed (1,383 questions, 8 domains, 24 objectives, 140 mock-eligible items, 1,219 provisional items).
- SQLite v6 schema and v3-to-v6 migration smoke tests: passed.
- Full project `tsc --noEmit`: not runnable in this environment because dependencies are not installed; TypeScript reports missing `expo/tsconfig.base` and Jest type definitions. GitHub CI must rerun the full check after `npm ci`.
