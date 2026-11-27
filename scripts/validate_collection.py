#!/usr/bin/env python3
"""Offline structural and provenance validation for certification collections."""
from __future__ import annotations
import json
import re
import difflib
import sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median
from urllib.parse import urlparse

APPROVED_HOSTS = {
    "platform.claude.com", "code.claude.com", "modelcontextprotocol.io",
    "blog.modelcontextprotocol.io", "cc.sj-cdn.net", "github.com", "docs.aws.amazon.com",
}
EXPECTED_DOMAINS = {
    "agents-workflows": ("Agents and Workflows", 17, [
        ("architecture-runtime-selection", "Architecture and Runtime Selection"),
        ("agent-sdk-construction-hooks", "Agent SDK Construction and Hooks"),
        ("agent-pattern-diagnosis", "Agent Pattern Diagnosis"),
    ]),
    "applications-integration": ("Applications and Integration", 20, [
        ("messages-api-mechanics", "Messages API Mechanics"),
        ("application-boundaries-surfaces", "Application Boundary and Surface Behavior"),
        ("configuration-sdlc", "Configuration and SDLC Integration"),
        ("integration-resilience", "Integration Resilience"),
    ]),
    "claude-code": ("Claude Code", 8, [
        ("claude-code-operation", "Claude Code Operation"),
        ("claude-code-customization", "Claude Code Customization and Extension"),
    ]),
    "eval-testing-debugging": ("Eval, Testing, and Debugging", 10, [
        ("evaluation-design", "Evaluation Design"),
        ("failure-mode-diagnosis", "Failure-Mode Diagnosis"),
    ]),
    "model-selection-optimization": ("Model Selection and Optimization", 12, [
        ("generation-mechanics-options", "Generation Mechanics and Model Options"),
        ("model-tier-release-planning", "Model Tier Selection and Release Planning"),
        ("cost-diagnosis-optimization", "Cost Diagnosis and Optimization"),
    ]),
    "prompt-context-engineering": ("Prompt and Context Engineering", 15, [
        ("context-management-long-sessions", "Context Management for Long-Running Sessions"),
        ("prompt-revision", "Prompt Revision"),
        ("structured-output-defensive-parsing", "Structured Output and Defensive Parsing"),
        ("grounding-source-citation", "Grounding and Source Citation"),
    ]),
    "security-safety": ("Security and Safety", 8, [
        ("prompt-injection-jailbreak-defense", "Prompt Injection and Jailbreak Defense"),
        ("deterministic-guardrails-least-privilege", "Deterministic Guardrails and Least Privilege"),
        ("api-key-credential-handling", "API Key and Credential Handling"),
    ]),
    "tools-mcp": ("Tools and MCP", 10, [
        ("tool-design-response-shaping", "Tool Design and Response Shaping"),
        ("mcp-server-development-integration", "MCP Server Development and Integration"),
        ("capability-mechanism-selection", "Capability Mechanism Selection"),
    ]),
}


def validate(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    errors: list[str] = []
    if data.get("schemaVersion") != 2:
        errors.append("schemaVersion must be 2")
    category = data.get("category", {})
    blueprint = category.get("blueprint", {})
    expected_blueprint = {
        "examCode": "CCDV-F", "guideVersion": "1.1", "effectiveFrom": "2026-12-07",
        "examItems": 70, "scoredItems": 60, "unscoredItems": 10, "durationMinutes": 120,
        "passingScaledScore": 720,
    }
    if "legacyBlueprint" in category:
        errors.append("the December 7, 2026 target collection must not include a competing legacy blueprint")
    if blueprint.get("format") != "Scenario-based multiple-choice items; each item states how many responses to select.":
        errors.append("blueprint format must state that each multiple-choice item specifies the number of responses to select")
    if not blueprint.get("weightBasis") or "60 scored" not in blueprint.get("weightBasis", ""):
        errors.append("blueprint must disclose that domain percentages apply to the 60 scored items")
    if not blueprint.get("unscoredItemDisclosure"):
        errors.append("blueprint must disclose that the 10 unscored items are not identifiable")
    for key, expected in expected_blueprint.items():
        if blueprint.get(key) != expected:
            errors.append(f"category.blueprint.{key}: expected {expected!r}")

    sources = {source.get("id"): source for source in data.get("sources", [])}
    if not sources:
        errors.append("source catalogue is empty")
    guide = sources.get("exam-guide-v1-1")
    guide_url = "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf"
    if not guide or guide.get("url") != guide_url or "Foundations Exam Guide" not in guide.get("title", "") or "effective 2026-12-07" not in guide.get("version", ""):
        errors.append("source catalogue must include the verified official CCDV-F guide effective 2026-12-07")
    for source_id, source in sources.items():
        parsed = urlparse(source.get("url", ""))
        if parsed.scheme != "https" or parsed.hostname not in APPROVED_HOSTS:
            errors.append(f"source {source_id}: not on an approved HTTPS documentation host")
        for field in ("title", "version", "scope", "verifiedAt"):
            if not source.get(field):
                errors.append(f"source {source_id}: missing {field}")

    topics = data.get("topics", [])
    topic_ids = [topic.get("id") for topic in topics]
    if len(topics) != 8 or len(set(topic_ids)) != 8:
        errors.append("must contain exactly eight uniquely identified domains")
    if topic_ids != list(EXPECTED_DOMAINS):
        errors.append("domain identity and order must exactly match CCDV-F guide 1.1")
    weights = {topic.get("id"): topic.get("weightPercent") for topic in topics}
    expected_weights = {key: item[1] for key, item in EXPECTED_DOMAINS.items()}
    if weights != expected_weights:
        errors.append(f"domain weights differ from guide 1.1: {weights}")
    if sum(float(value or 0) for value in weights.values()) != 100:
        errors.append("domain weights must sum to 100")

    sections = {}
    for topic in topics:
        expected_title, expected_weight, expected_sections = EXPECTED_DOMAINS.get(topic.get("id"), (None, None, []))
        if topic.get("title") != expected_title:
            errors.append(f"domain {topic.get('id')}: title must be {expected_title!r}")
        actual_objectives = [(section.get("id"), section.get("title")) for section in topic.get("sections", [])]
        if actual_objectives != expected_sections:
            errors.append(f"domain {topic.get('id')}: objective names and order must exactly match the official guide")
        for section in topic.get("sections", []):
            key = (topic.get("id"), section.get("id"))
            if key in sections:
                errors.append(f"duplicate skill objective {key}")
            sections[key] = section
            lesson = section.get("lesson", {})
            if not lesson.get("overview") or len(lesson.get("keyPoints", [])) < 3 or not lesson.get("example"):
                errors.append(f"objective {key}: incomplete lesson")
            for source_id in section.get("sourceIds", []):
                if source_id not in sources:
                    errors.append(f"objective {key}: unresolved source {source_id}")
            refs = section.get("sourceRefs", [])
            if not refs:
                errors.append(f"objective {key}: missing resolved source references")
            for ref in refs:
                catalog = sources.get(ref.get("id")) if isinstance(ref, dict) else None
                if not catalog or ref.get("url") != catalog.get("url") or ref.get("title") != catalog.get("title"):
                    errors.append(f"objective {key}: source reference does not match the official catalogue")
    if len(sections) != 24:
        errors.append(f"expected 24 objectives; found {len(sections)}")

    questions = data.get("questions", [])
    ids = [question.get("id") for question in questions]
    if len(ids) != len(set(ids)):
        errors.append("duplicate question IDs")
    prompt_counts = Counter(re.sub(r"\s+", " ", q.get("prompt", "").strip().lower()) for q in questions)
    if any(count > 1 for count in prompt_counts.values()):
        errors.append("duplicate question prompts")
    # Near-duplicate checks apply to scored-style practice items only. Knowledge
    # checks intentionally use a shared objective-scoped stem template, so
    # comparing them as raw strings would produce false positives.
    exam_prompts = [
        (q.get("id", ""), re.sub(r"\s+", " ", q.get("prompt", "").strip().lower()))
        for q in questions if q.get("purpose") == "exam-practice" and q.get("mockEligible") is True
    ]
    for index, (left_id, left_prompt) in enumerate(exam_prompts):
        for right_id, right_prompt in exam_prompts[index + 1:]:
            if difflib.SequenceMatcher(None, left_prompt, right_prompt).ratio() >= 0.78:
                errors.append(f"near-duplicate exam prompts: {left_id} and {right_id}")
    purpose_counts = Counter(q.get("purpose") for q in questions)
    type_counts = Counter((q.get("purpose"), q.get("type")) for q in questions)
    by_domain = defaultdict(Counter)
    exam_single_choice_positions = Counter()
    learning_choice_positions = Counter()
    multi_choice_positions = Counter()
    for index, question in enumerate(questions):
        item = question.get("id", f"questions[{index}]")
        key = (question.get("topicId"), question.get("sectionId"))
        if key not in sections:
            errors.append(f"{item}: unknown domain/skill objective {key}")
        if question.get("purpose") not in {"exam-practice", "knowledge-check"}:
            errors.append(f"{item}: invalid purpose")
        if question.get("type") not in {"single-choice", "multiple-response"}:
            errors.append(f"{item}: CCDV-F guide 1.1 items must be multiple-choice (single-choice or multiple-response), not true-false")
        if question.get("difficulty") not in {"beginner", "intermediate", "advanced"}:
            errors.append(f"{item}: invalid editorial difficulty label")
        if not isinstance(question.get("explanation"), str) or not question.get("explanation", "").strip():
            errors.append(f"{item}: missing explanation")
        by_domain[question.get("topicId")][question.get("purpose")] += 1
        options = question.get("options", [])
        if len(options) != 4 or len({o.get("id") for o in options}) != 4:
            errors.append(f"{item}: expected four options with unique IDs")
        option_ids = {o.get("id") for o in options}
        correct = question.get("correctAnswer")
        correct_ids = correct if isinstance(correct, list) else [correct]
        if not correct_ids or len(set(correct_ids)) != len(correct_ids) or any(answer not in option_ids for answer in correct_ids):
            errors.append(f"{item}: invalid correct-answer references")
        if question.get("selectCount") != len(correct_ids):
            errors.append(f"{item}: selectCount does not equal correct-answer count")
        if question.get("type") == "multiple-response" and not isinstance(correct, list):
            errors.append(f"{item}: multiple-response answer must be an array")
        if question.get("type") == "single-choice" and isinstance(correct, list):
            errors.append(f"{item}: single-choice answer must be one option ID")
        if question.get("type") == "single-choice" and isinstance(correct, str):
            if question.get("purpose") == "exam-practice":
                exam_single_choice_positions[correct] += 1
            elif question.get("purpose") == "knowledge-check":
                learning_choice_positions[correct] += 1
        if question.get("type") == "multiple-response":
            multi_choice_positions.update(correct_ids)
        prompt = question.get("prompt", "")
        if question.get("purpose") == "exam-practice":
            if question.get("type") == "multiple-response" and not re.search(rf"Select {question.get('selectCount')} responses?\.?$", prompt):
                errors.append(f"{item}: multiple-response prompt does not state exact response count")
            if question.get("type") == "single-choice" and not re.search(r"Select 1 response\.?$", prompt):
                errors.append(f"{item}: single-choice prompt must state that one response is required")
            if len(prompt.split()) < 16:
                errors.append(f"{item}: scenario stem is too short")
        rationales = question.get("optionRationales", {})
        if question.get('mockEligible') and (set(rationales) != option_ids or any(not isinstance(v, str) or not v.strip() for v in rationales.values())):
            errors.append(f"{item}: mock-eligible questions require one rationale for every option")
        if not isinstance(question.get('mockEligible'), bool):
            errors.append(f"{item}: mockEligible must be an explicit boolean")
        if question.get('mockEligible') and question.get('reviewStatus') == 'legacy-provisional':
            errors.append(f"{item}: provisional legacy question cannot be mock-eligible")
        source_ids = question.get("sourceIds", [])
        if not source_ids or any(source_id not in sources for source_id in source_ids):
            errors.append(f"{item}: missing or unresolved source references")
        if "exam-guide-v1-1" not in source_ids:
            errors.append(f"{item}: missing the authoritative December 7, 2026 exam-guide reference")

    if any("November 2026" in str(source.get("version", "")) or source.get("id") == "exam-guide-legacy" for source in sources.values()):
        errors.append("legacy November blueprint references must not appear in the December-targeted collection")
    mock_eligible_count = sum(1 for q in questions if q.get('mockEligible') is True)
    if mock_eligible_count != 140:
        errors.append(f"expected 140 mock-eligible December exam items to support two blueprint-sized forms; found {mock_eligible_count}")
    if purpose_counts["exam-practice"] < 400:
        errors.append(f"expected the retained legacy exam-practice bank plus December additions; found {purpose_counts['exam-practice']}")
    if purpose_counts["knowledge-check"] < 900:
        errors.append(f"expected the retained legacy knowledge-check bank plus objective lessons; found {purpose_counts['knowledge-check']}")
    # Avoid positional answer-pattern leakage in the single-choice banks.
    for label in ("A", "B", "C", "D"):
        count = exam_single_choice_positions[label]
        if count < 80 or count > 105:
            errors.append(f"exam single-choice correct-position balance out of bounds for {label}: {count}")
        learn_count = learning_choice_positions[label]
        if learn_count < 210 or learn_count > 255:
            errors.append(f"knowledge-check correct-position balance out of bounds for {label}: {learn_count}")
    for label in ("A", "B", "C", "D"):
        if multi_choice_positions[label] < 35 or multi_choice_positions[label] > 55:
            errors.append(f"multiple-response selected-position balance out of bounds for {label}: {multi_choice_positions[label]}")
    for key in sections:
        objective_questions = [q for q in questions if (q.get("topicId"), q.get("sectionId")) == key]
        if not any(q.get("purpose") == "knowledge-check" for q in objective_questions):
            errors.append(f"objective {key}: no knowledge check")
        if not any(q.get("purpose") == "exam-practice" for q in objective_questions):
            errors.append(f"objective {key}: no exam-practice question")
    quotas = {"agents-workflows": 12, "applications-integration": 14, "claude-code": 6,
              "eval-testing-debugging": 7, "model-selection-optimization": 8,
              "prompt-context-engineering": 10, "security-safety": 6, "tools-mcp": 7}
    for domain_id, quota in quotas.items():
        available = sum(1 for q in questions if q.get('topicId') == domain_id and q.get('purpose') == 'exam-practice' and q.get('mockEligible') is True)
        if available < quota * 2:
            errors.append(f"domain {domain_id}: {available} questions cannot fill two mock quotas ({quota * 2} required)")

    if errors:
        raise SystemExit("Collection validation failed:\n- " + "\n- ".join(errors))
    exam_questions = [q for q in questions if q.get("purpose") == "exam-practice" and q.get('mockEligible') is True]
    exam_lengths = [len(q.get("prompt", "").split()) for q in exam_questions]
    question_sources = sum(1 for q in questions if q.get("sourceIds"))
    return {
        "category": category.get("title"),
        "guideVersion": blueprint.get("guideVersion"),
        "effectiveFrom": blueprint.get("effectiveFrom"),
        "domains": len(topics),
        "objectives": len(sections),
        "questions": len(questions),
        "examPractice": purpose_counts["exam-practice"],
        "knowledgeCheck": purpose_counts["knowledge-check"],
        "questionPoolSupportsTwoMockForms": True,
        "mockEligibleItems": mock_eligible_count,
        "legacyProvisionalItems": sum(1 for q in questions if q.get('reviewStatus') == 'legacy-provisional'),
        "legacyQuestionPoolRetained": True,
        "knowledgeChecks": purpose_counts["knowledge-check"],
        "examTypes": {kind: type_counts[("exam-practice", kind)] for kind in ("single-choice", "multiple-response")},
        "answerPositionDistribution": {
            "examSingleChoice": {label: exam_single_choice_positions[label] for label in ("A", "B", "C", "D")},
            "knowledgeChecks": {label: learning_choice_positions[label] for label in ("A", "B", "C", "D")},
            "multipleResponseSelections": {label: multi_choice_positions[label] for label in ("A", "B", "C", "D")},
        },
        "sources": len(sources),
        "mockExamItems": blueprint.get("examItems"),
        "mockQuotas": quotas,
    }


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("src/content/claude-certified-developer-foundations.json")
    print(json.dumps(validate(target), ensure_ascii=False, indent=2))
