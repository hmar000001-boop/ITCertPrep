# CCDV-F v1.2 provisional review status — 2026-11-27

Target: December 7, 2026 CCDV-F v1.1 exam guide only.

## Completed in this review
- E03 first-pass review: exam-0051 through exam-0075 (25/25).
- E01/E02 independent blind verification: exam-0001 through exam-0050 (50/50).
- Updated question-level tracker with independent blind verdicts for E01/E02 and first-pass verdicts for E03.
- Source verification against current official Anthropic/Claude documentation and the December guide.

## Release decision
- Questions reviewed in these batches promoted: 0.
- E01/E02 remain provisional and `mockEligible=false`.
- E03 remains provisional and `mockEligible=false`.
- The question JSON was not modified.

## Key findings
- E03 items 0051–0067 are predominantly generic requirements/SDLC material incorrectly filed against Messages API Mechanics or Configuration and SDLC Integration.
- E03 items 0070, 0073 and 0075 have direct multiple-response or answer-key defects; 0055 and 0065 also have unresponsive selections.
- E02 items 0032–0034 falsely claim the December guide names PydanticAI, Strands or LangGraph; exact-term searches of the official PDF returned no matches.
- Agent SDK `tools`, `allowed_tools`, `disallowed_tools`, and permission policy semantics are product/configuration-dependent. The legacy items need precise product naming; no blanket claim that `allowed_tools` always defines the complete tool surface should be used.
- E01/E02: 18 items have significant answer-key, false-attribution, ambiguity, duplicate, or incomplete-procedure issues needing correction before any mock eligibility review.

## Next review
- Next first-pass batch: E04, exam-0076 through exam-0100.
- After E01/E02 rewrites, perform a second blind verification of revised versions before releasing any question.
- After E03 corrections, perform an independent second review of all revised E03 items.
