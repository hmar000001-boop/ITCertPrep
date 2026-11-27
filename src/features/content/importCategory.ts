import type { SQLiteDatabase } from 'expo-sqlite';
import type { CategoryContent, ContentQuestion, SourceReference } from '../../types/content';
import { ensureDefaultMockExamProfiles } from '../quiz/mockExamProfiles';

export interface ImportIssue { path: string; message: string }
export type ValidationResult = { ok: true; content: CategoryContent } | { ok: false; issues: ImportIssue[] };
export interface ImportResult { preservedProgress: number; removedProgress: number }
const difficulties = new Set(['beginner', 'intermediate', 'advanced']);
const questionTypes = new Set(['single-choice', 'multiple-response', 'true-false']);
const purposes = new Set(['exam-practice', 'knowledge-check']);
const idPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const allowedSourceHosts = new Set(['platform.claude.com', 'code.claude.com', 'modelcontextprotocol.io', 'blog.modelcontextprotocol.io', 'cc.sj-cdn.net']);
const officialExamGuideUrl = 'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf';
const expectedDomains: Record<string, { weight: number; order: number; objectives: string[] }> = {
  'agents-workflows': { weight: 17, order: 1, objectives: ['architecture-runtime-selection', 'agent-sdk-construction-hooks', 'agent-pattern-diagnosis'] },
  'applications-integration': { weight: 20, order: 2, objectives: ['messages-api-mechanics', 'application-boundaries-surfaces', 'configuration-sdlc', 'integration-resilience'] },
  'claude-code': { weight: 8, order: 3, objectives: ['claude-code-operation', 'claude-code-customization'] },
  'eval-testing-debugging': { weight: 10, order: 4, objectives: ['evaluation-design', 'failure-mode-diagnosis'] },
  'model-selection-optimization': { weight: 12, order: 5, objectives: ['generation-mechanics-options', 'model-tier-release-planning', 'cost-diagnosis-optimization'] },
  'prompt-context-engineering': { weight: 15, order: 6, objectives: ['context-management-long-sessions', 'prompt-revision', 'structured-output-defensive-parsing', 'grounding-source-citation'] },
  'security-safety': { weight: 8, order: 7, objectives: ['prompt-injection-jailbreak-defense', 'deterministic-guardrails-least-privilege', 'api-key-credential-handling'] },
  'tools-mcp': { weight: 10, order: 8, objectives: ['tool-design-response-shaping', 'mcp-server-development-integration', 'capability-mechanism-selection'] },
};
const expectedDomainTitles: Record<string, string> = {
  'agents-workflows': 'Agents and Workflows',
  'applications-integration': 'Applications and Integration',
  'claude-code': 'Claude Code',
  'eval-testing-debugging': 'Eval, Testing, and Debugging',
  'model-selection-optimization': 'Model Selection and Optimization',
  'prompt-context-engineering': 'Prompt and Context Engineering',
  'security-safety': 'Security and Safety',
  'tools-mcp': 'Tools and MCP',
};
const expectedObjectiveTitles: Record<string, string> = {
  'architecture-runtime-selection': 'Architecture and Runtime Selection',
  'agent-sdk-construction-hooks': 'Agent SDK Construction and Hooks',
  'agent-pattern-diagnosis': 'Agent Pattern Diagnosis',
  'messages-api-mechanics': 'Messages API Mechanics',
  'application-boundaries-surfaces': 'Application Boundary and Surface Behavior',
  'configuration-sdlc': 'Configuration and SDLC Integration',
  'integration-resilience': 'Integration Resilience',
  'claude-code-operation': 'Claude Code Operation',
  'claude-code-customization': 'Claude Code Customization and Extension',
  'evaluation-design': 'Evaluation Design',
  'failure-mode-diagnosis': 'Failure-Mode Diagnosis',
  'generation-mechanics-options': 'Generation Mechanics and Model Options',
  'model-tier-release-planning': 'Model Tier Selection and Release Planning',
  'cost-diagnosis-optimization': 'Cost Diagnosis and Optimization',
  'context-management-long-sessions': 'Context Management for Long-Running Sessions',
  'prompt-revision': 'Prompt Revision',
  'structured-output-defensive-parsing': 'Structured Output and Defensive Parsing',
  'grounding-source-citation': 'Grounding and Source Citation',
  'prompt-injection-jailbreak-defense': 'Prompt Injection and Jailbreak Defense',
  'deterministic-guardrails-least-privilege': 'Deterministic Guardrails and Least Privilege',
  'api-key-credential-handling': 'API Key and Credential Handling',
  'tool-design-response-shaping': 'Tool Design and Response Shaping',
  'mcp-server-development-integration': 'MCP Server Development and Integration',
  'capability-mechanism-selection': 'Capability Mechanism Selection',
};
const mockQuotas: Record<string, number> = {
  'agents-workflows': 12, 'applications-integration': 14, 'claude-code': 6, 'eval-testing-debugging': 7,
  'model-selection-optimization': 8, 'prompt-context-engineering': 10, 'security-safety': 6, 'tools-mcp': 7,
};
const isRecord = (value: unknown): value is Record<string, any> => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const asStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

export function validateCategoryContent(value: unknown): ValidationResult {
  const issues: ImportIssue[] = [];
  const issue = (path: string, message: string) => issues.push({ path, message });
  if (!isRecord(value)) return { ok: false, issues: [{ path: '$', message: 'Expected the JSON root to be an object.' }] };
  if (![1, 2].includes(value.schemaVersion)) issue('schemaVersion', 'Expected schemaVersion 1 or 2.');
  if (!isRecord(value.category)) issue('category', 'Expected an object with id, title, and contentVersion.');
  if (!Array.isArray(value.topics)) issue('topics', 'Expected an array.');
  if (!Array.isArray(value.questions)) issue('questions', 'Expected an array.');
  if (issues.length) return { ok: false, issues };

  const category = value.category as Record<string, any>;
  const topics = value.topics as unknown[];
  const questions = value.questions as unknown[];
  const version2 = value.schemaVersion === 2;
  const validId = (candidate: unknown) => typeof candidate === 'string' && idPattern.test(candidate);
  if (!validId(category.id)) issue('category.id', 'Must be a valid category ID.');
  if (typeof category.title !== 'string' || !category.title.trim()) issue('category.title', 'Must be a non-empty string.');
  if (!Number.isSafeInteger(category.contentVersion) || Number(category.contentVersion) < 1) issue('category.contentVersion', 'Must be a positive integer.');

  const sources = new Map<string, SourceReference>();
  if (version2) {
    if (!Array.isArray(value.sources) || value.sources.length === 0) issue('sources', 'Version 2 collections require an official source catalogue.');
    else value.sources.forEach((source: unknown, index: number) => {
      const path = `sources[${index}]`;
      if (!isRecord(source)) { issue(path, 'Expected a source reference object.'); return; }
      if (!validId(source.id)) issue(`${path}.id`, 'Must be a valid source ID.');
      else if (sources.has(source.id)) issue(`${path}.id`, `Duplicate source ID “${source.id}”.`);
      if (typeof source.title !== 'string' || !source.title.trim()) issue(`${path}.title`, 'Source title is required.');
      if (typeof source.version !== 'string' || !source.version.trim()) issue(`${path}.version`, 'Source version is required.');
      if (typeof source.scope !== 'string' || !source.scope.trim()) issue(`${path}.scope`, 'Source scope is required.');
      if (typeof source.verifiedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(source.verifiedAt)) issue(`${path}.verifiedAt`, 'Use YYYY-MM-DD for source verification date.');
      try {
        const parsed = new URL(String(source.url));
        if (parsed.protocol !== 'https:' || !allowedSourceHosts.has(parsed.hostname)) issue(`${path}.url`, 'Source must use HTTPS and an approved official documentation host.');
      } catch { issue(`${path}.url`, 'Source URL must be a valid HTTPS URL.'); }
      if (typeof source.id === 'string') sources.set(source.id, source as SourceReference);
    });
  }

  if (version2) {
    const guide = sources.get('exam-guide-v1-1');
    if (!guide || guide.url !== officialExamGuideUrl || !guide.title.includes('Foundations Exam Guide') || !guide.version.includes('effective 2026-12-07')) {
      issue('sources.exam-guide-v1-1', 'The authoritative December 7, 2026 CCDV-F guide must use the verified official PDF URL, title and effective date.');
    }
  }

  const topicIds = new Set<string>();
  const topicSections = new Set<string>();
  let totalWeight = 0;
  const examSinglePositions: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  const learningPositions: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  const multiPositions: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  topics.forEach((raw, ti) => {
    const path = `topics[${ti}]`;
    if (!isRecord(raw)) { issue(path, 'Expected a topic object.'); return; }
    if (!validId(raw.id)) issue(`${path}.id`, 'Must be a valid non-empty ID.');
    else if (typeof raw.id === 'string') { if (topicIds.has(raw.id)) issue(`${path}.id`, `Duplicate topic ID “${raw.id}”.`); else topicIds.add(raw.id); }
    if (typeof raw.title !== 'string' || !raw.title.trim()) issue(`${path}.title`, 'Must be a non-empty string.');
    if (version2) {
      if (!Number.isInteger(raw.sortOrder) || raw.sortOrder < 1) issue(`${path}.sortOrder`, 'Must be a positive integer.');
      if (typeof raw.weightPercent !== 'number' || raw.weightPercent <= 0 || raw.weightPercent > 100) issue(`${path}.weightPercent`, 'Must be a percentage greater than 0 and at most 100.');
      else totalWeight += raw.weightPercent;
      if (typeof raw.description !== 'string' || !raw.description.trim()) issue(`${path}.description`, 'Domain description is required.');
    }
    if (!Array.isArray(raw.sections) || raw.sections.length === 0) { issue(`${path}.sections`, 'Expected a non-empty array of skill objectives.'); return; }
    const localSections = new Set<string>();
    raw.sections.forEach((section: unknown, si: number) => {
      const sp = `${path}.sections[${si}]`;
      if (!isRecord(section)) { issue(sp, 'Expected a section object.'); return; }
      if (!validId(section.id)) issue(`${sp}.id`, 'Must be a valid non-empty ID.');
      else if (typeof section.id === 'string') {
        if (localSections.has(section.id)) issue(`${sp}.id`, `Duplicate section ID “${section.id}” within the topic.`);
        else { localSections.add(section.id); if (typeof raw.id === 'string') topicSections.add(`${raw.id}/${section.id}`); }
      }
      if (typeof section.title !== 'string' || !section.title.trim()) issue(`${sp}.title`, 'Must be a non-empty string.');
      if (version2) {
        if (!Number.isInteger(section.sortOrder) || section.sortOrder < 1) issue(`${sp}.sortOrder`, 'Must be a positive integer.');
        if (typeof section.description !== 'string' || !section.description.trim()) issue(`${sp}.description`, 'Skill-objective description is required.');
        if (!isRecord(section.lesson) || typeof section.lesson.overview !== 'string' || !section.lesson.overview.trim() || !Array.isArray(section.lesson.keyPoints) || section.lesson.keyPoints.length < 3 || !section.lesson.keyPoints.every((point: unknown) => typeof point === 'string' && point.trim()) || typeof section.lesson.example !== 'string' || !section.lesson.example.trim()) issue(`${sp}.lesson`, 'Each objective needs an overview, at least three key points and a worked example.');
        if (!asStringArray(section.sourceIds) || section.sourceIds.length === 0 || section.sourceIds.some(id => !sources.has(id))) issue(`${sp}.sourceIds`, 'Each objective must reference at least one source in the source catalogue.');
        if (!Array.isArray(section.sourceRefs) || section.sourceRefs.length === 0) issue(`${sp}.sourceRefs`, 'Resolved source references are required for the app.');
        else section.sourceRefs.forEach((reference: unknown, ri: number) => {
          const rp = `${sp}.sourceRefs[${ri}]`;
          if (!isRecord(reference) || typeof reference.id !== 'string' || !sources.has(reference.id)) issue(rp, 'Each resolved reference must match an ID in the official source catalogue.');
          else if (reference.url !== sources.get(reference.id)?.url || reference.title !== sources.get(reference.id)?.title || reference.version !== sources.get(reference.id)?.version || reference.scope !== sources.get(reference.id)?.scope || reference.verifiedAt !== sources.get(reference.id)?.verifiedAt) issue(rp, 'Resolved source metadata must match the source catalogue.');
        });
      }
    });
  });

  if (version2) {
    if ('legacyBlueprint' in category) issue('category.legacyBlueprint', 'The December 7, 2026 edition must be the only blueprint in this collection.');
    if (topics.length !== 8) issue('topics', 'CCDV-F guide 1.1 requires exactly eight certification domains.');
    if (topics.reduce<number>((count, raw) => count + (isRecord(raw) && Array.isArray(raw.sections) ? raw.sections.length : 0), 0) !== 24) issue('topics', 'CCDV-F guide 1.1 requires exactly 24 skill objectives.');
    if (Math.abs(totalWeight - 100) > 0.01) issue('topics.weightPercent', `Domain weights must sum to 100; received ${totalWeight}.`);
    topics.forEach((raw: unknown, index: number) => {
      if (!isRecord(raw) || typeof raw.id !== 'string') return;
      const expected = expectedDomains[raw.id];
      if (!expected) { issue(`topics[${index}].id`, `“${raw.id}” is not a domain in CCDV-F guide 1.1.`); return; }
      if (raw.title !== expectedDomainTitles[raw.id]) issue(`topics[${index}].title`, `Domain title must be “${expectedDomainTitles[raw.id]}”.`);
      if (raw.sortOrder !== expected.order || raw.weightPercent !== expected.weight) issue(`topics[${index}]`, `Domain order and weight must match the official blueprint (${expected.order}, ${expected.weight}%).`);
      const actual = Array.isArray(raw.sections) ? raw.sections.map((section: any) => section?.id) : [];
      if (JSON.stringify(actual) !== JSON.stringify(expected.objectives)) issue(`topics[${index}].sections`, 'Skill objectives and their order must match the official blueprint.');
      if (Array.isArray(raw.sections)) raw.sections.forEach((section: any) => { if (section?.title !== expectedObjectiveTitles[section?.id]) issue(`topics[${index}].sections.${section?.id}.title`, `Objective title must be “${expectedObjectiveTitles[section?.id]}”.`); });
    });
    const blueprint = category.blueprint;
    if (!isRecord(blueprint) || blueprint.examCode !== 'CCDV-F' || blueprint.guideVersion !== '1.1' || blueprint.effectiveFrom !== '2026-12-07' || blueprint.examItems !== 70 || blueprint.scoredItems !== 60 || blueprint.unscoredItems !== 10 || blueprint.scoredItems + blueprint.unscoredItems !== blueprint.examItems || blueprint.durationMinutes !== 120 || blueprint.passingScaledScore !== 720 || JSON.stringify(blueprint.scaledScoreRange) !== JSON.stringify([100, 1000]) || blueprint.format !== 'Scenario-based multiple-choice items; each item states how many responses to select.' || typeof blueprint.weightBasis !== 'string' || !blueprint.weightBasis.includes('60 scored') || typeof blueprint.unscoredItemDisclosure !== 'string' || !blueprint.unscoredItemDisclosure.trim()) issue('category.blueprint', 'Blueprint format, scored-item weight basis, scoring and unscored-item disclosure must match CCDV-F guide 1.1 effective 2026-12-07.');
    if (!isRecord(blueprint) || typeof blueprint.mockExamNote !== 'string' || !blueprint.mockExamNote.trim() || typeof blueprint.difficultyScaleNote !== 'string' || !blueprint.difficultyScaleNote.trim()) issue('category.blueprint', 'Mock-exam and non-official difficulty-label limitations must be documented.');
    const mockDefaults = category.mockExamDefaults;
    if (!isRecord(mockDefaults) || mockDefaults.questionCount !== 70 || mockDefaults.durationMinutes !== 120 || mockDefaults.selectionStrategy !== 'domain-weighted') issue('category.mockExamDefaults', 'The December CCDV-F default mock profile must be 70 questions, 120 minutes and domain-weighted; users can edit this profile in the app.');
  }

  const questionIds = new Set<string>();
  const prompts = new Set<string>();
  questions.forEach((raw, qi) => {
    const path = `questions[${qi}]`;
    if (!isRecord(raw)) { issue(path, 'Expected a question object.'); return; }
    for (const key of ['id', 'topicId', 'sectionId'] as const) if (!validId(raw[key])) issue(`${path}.${key}`, 'Must be a valid non-empty ID.');
    if (typeof raw.id === 'string' && validId(raw.id)) { if (questionIds.has(raw.id)) issue(`${path}.id`, `Duplicate question ID “${raw.id}”.`); else questionIds.add(raw.id); }
    if (typeof raw.topicId === 'string' && !topicIds.has(raw.topicId)) issue(`${path}.topicId`, `Topic “${raw.topicId}” is not defined in topics.`);
    if (typeof raw.topicId === 'string' && typeof raw.sectionId === 'string' && !topicSections.has(`${raw.topicId}/${raw.sectionId}`)) issue(`${path}.sectionId`, `Section “${raw.sectionId}” is not defined under topic “${raw.topicId}”.`);
    if (!questionTypes.has(String(raw.type))) issue(`${path}.type`, 'Must be single-choice, multiple-response or true-false.');
    if (version2 && raw.type === 'true-false') issue(`${path}.type`, 'CCDV-F guide 1.1 items are multiple-choice; true-false items are not valid certification questions.');
    for (const key of ['prompt', 'explanation'] as const) if (typeof raw[key] !== 'string' || !raw[key].trim()) issue(`${path}.${key}`, 'Must be a non-empty string.');
    if (typeof raw.prompt === 'string') { const normalized = raw.prompt.trim().toLowerCase().replace(/\s+/g, ' '); if (prompts.has(normalized)) issue(`${path}.prompt`, 'Exact duplicate prompt; each item must test a distinct scenario or concept.'); else prompts.add(normalized); }
    if (!difficulties.has(String(raw.difficulty))) issue(`${path}.difficulty`, 'Must be beginner, intermediate or advanced.');
    if (raw.source !== undefined && typeof raw.source !== 'string') issue(`${path}.source`, 'If provided, must be a string.');
    if (!Array.isArray(raw.options)) issue(`${path}.options`, 'Expected an array.');
    else {
      const optionIds = new Set<string>();
      if (raw.type !== 'true-false' && raw.options.length !== (version2 ? 4 : raw.options.length)) issue(`${path}.options`, 'Version 2 certification questions require exactly four options.');
      if (raw.type === 'true-false' && raw.options.length !== 0) issue(`${path}.options`, 'True-false questions must have an empty options array.');
      raw.options.forEach((option: unknown, oi: number) => {
        const op = `${path}.options[${oi}]`;
        if (!isRecord(option)) { issue(op, 'Expected an option object with id and text.'); return; }
        if (typeof option.id !== 'string' || !option.id.trim()) issue(`${op}.id`, 'Must be a non-empty string.');
        else if (optionIds.has(option.id)) issue(`${op}.id`, `Duplicate option ID “${option.id}”.`);
        else optionIds.add(option.id);
        if (typeof option.text !== 'string' || !option.text.trim()) issue(`${op}.text`, 'Must be a non-empty string.');
      });
      if (version2 && raw.type !== 'true-false' && raw.options.map((option: any) => option?.id).join(',') !== 'A,B,C,D') issue(`${path}.options`, 'Certification answer choices must be labelled A, B, C and D in display order.');
      if (raw.type === 'single-choice' && (typeof raw.correctAnswer !== 'string' || !optionIds.has(raw.correctAnswer))) issue(`${path}.correctAnswer`, 'Must match exactly one option ID.');
      if (raw.type === 'multiple-response') {
        if (!Array.isArray(raw.correctAnswer) || raw.correctAnswer.length < 2) issue(`${path}.correctAnswer`, 'Must be an array containing at least two option IDs.');
        else {
          const unique = new Set(raw.correctAnswer);
          if (unique.size !== raw.correctAnswer.length || raw.correctAnswer.some((id: unknown) => typeof id !== 'string' || !optionIds.has(id))) issue(`${path}.correctAnswer`, 'Every correct answer must be a unique existing option ID.');
        }
      }
      if (raw.type === 'true-false' && typeof raw.correctAnswer !== 'boolean') issue(`${path}.correctAnswer`, 'Must be a JSON boolean.');
      if (version2) {
        if (raw.type === 'single-choice' && typeof raw.correctAnswer === 'string' && /^[A-D]$/.test(raw.correctAnswer)) {
          if (raw.purpose === 'exam-practice' && raw.mockEligible === true) examSinglePositions[raw.correctAnswer] += 1;
          if (raw.purpose === 'knowledge-check') learningPositions[raw.correctAnswer] += 1;
        }
        if (raw.type === 'multiple-response' && Array.isArray(raw.correctAnswer) && raw.mockEligible === true) for (const answer of raw.correctAnswer) if (typeof answer === 'string' && /^[A-D]$/.test(answer)) multiPositions[answer] += 1;
        if (typeof raw.mockEligible !== 'boolean') issue(`${path}.mockEligible`, 'Must explicitly state whether this item is eligible for mock-exam sampling.');
        if (raw.mockEligible === true && raw.purpose !== 'exam-practice') issue(`${path}.mockEligible`, 'Only exam-practice items can be mock-eligible.');
        if (raw.reviewStatus !== 'legacy-provisional' && typeof raw.reviewStatus !== 'string') issue(`${path}.reviewStatus`, 'A review-status label is required.');
        const count = raw.selectCount;
        const expected = Array.isArray(raw.correctAnswer) ? raw.correctAnswer.length : 1;
        if (!Number.isInteger(count) || count !== expected) issue(`${path}.selectCount`, `Must equal the number of correct answers (${expected}).`);
        if (!purposes.has(String(raw.purpose))) issue(`${path}.purpose`, 'Must be exam-practice or knowledge-check.');
        if (raw.purpose === 'exam-practice' && raw.type === 'multiple-response' && typeof raw.prompt === 'string' && !new RegExp(`Select ${count} responses?\\.?$`).test(raw.prompt)) issue(`${path}.prompt`, `Multiple-response items must state “Select ${count} response(s)” at the end.`);
        if (raw.purpose === 'exam-practice' && raw.type === 'single-choice' && typeof raw.prompt === 'string' && !/Select 1 response\.?$/.test(raw.prompt)) issue(`${path}.prompt`, 'Single-choice items must state that one response is required.');
        if (raw.purpose === 'exam-practice' && typeof raw.prompt === 'string' && raw.prompt.trim().split(/\s+/).length < 16) issue(`${path}.prompt`, 'Exam practice items need a meaningful scenario rather than a short recall stem.');
        if (!asStringArray(raw.sourceIds) || raw.sourceIds.length === 0 || raw.sourceIds.some(id => !sources.has(id))) issue(`${path}.sourceIds`, 'Every question must cite a source in the source catalogue.');
        else if (!raw.sourceIds.includes('exam-guide-v1-1')) issue(`${path}.sourceIds`, 'Every certification question must cite the authoritative December 7, 2026 guide.');
        if (raw.mockEligible === true && (!isRecord(raw.optionRationales) || raw.options.some((option: any) => typeof raw.optionRationales?.[option.id] !== 'string' || !raw.optionRationales[option.id].trim()))) issue(`${path}.optionRationales`, 'Mock-eligible items need a rationale for every option, including distractors.');
      }
    }
  });

  if (!topics.length) issue('topics', 'A category must contain at least one topic.');
  if (!questions.length) issue('questions', 'A category must contain at least one question.');
  if (version2) {
    const examItems = questions.filter((question: any) => isRecord(question) && question.purpose === 'exam-practice');
    const learningItems = questions.filter((question: any) => isRecord(question) && question.purpose === 'knowledge-check');
    if (!examItems.length || !learningItems.length) issue('questions', 'The collection must contain both exam-practice items and knowledge checks.');
    const sectionKeys = new Set(topics.flatMap((topic: any) => Array.isArray(topic.sections) ? topic.sections.map((section: any) => `${topic.id}/${section.id}`) : []));
    for (const key of sectionKeys) {
      if (!questions.some((question: any) => question.topicId === key.split('/')[0] && question.sectionId === key.split('/')[1] && question.purpose === 'knowledge-check')) issue(`sections.${key}`, 'Every objective needs at least one knowledge check.');
      if (!questions.some((question: any) => question.topicId === key.split('/')[0] && question.sectionId === key.split('/')[1] && question.purpose === 'exam-practice')) issue(`sections.${key}`, 'Every objective needs at least one exam-practice item.');
    }
    for (const label of ['A', 'B', 'C', 'D']) {
      if (examSinglePositions[label] < 20 || examSinglePositions[label] > 40) issue('questions.correctAnswer', `Mock-pool single-choice answers are position-biased at ${label} (${examSinglePositions[label]}).`);
      if (learningPositions[label] < 210 || learningPositions[label] > 255) issue('questions.correctAnswer', `Knowledge-check answers are position-biased at ${label} (${learningPositions[label]}).`);
      if (multiPositions[label] < 10 || multiPositions[label] > 20) issue('questions.correctAnswer', `Mock-pool multiple-response answer positions are imbalanced at ${label} (${multiPositions[label]}).`);
    }
    const eligibleCount = questions.filter((question: any) => isRecord(question) && question.mockEligible === true).length;
    if (eligibleCount !== 140) issue('questions.mockEligible', `Expected 140 December blueprint-screened items to support two forms; found ${eligibleCount}.`);
    for (const [domainId, quota] of Object.entries(mockQuotas)) {
      const available = questions.filter((question: any) => isRecord(question) && question.topicId === domainId && question.purpose === 'exam-practice' && question.mockEligible === true).length;
      if (available < quota * 2) issue(`topics.${domainId}`, `Only ${available} mock-eligible questions exist; ${quota * 2} are needed to support two non-overlapping forms at the published sample quota.`);
    }
  }
  return issues.length ? { ok: false, issues } : { ok: true, content: value as unknown as CategoryContent };
}

export async function categoryExists(db: SQLiteDatabase, id: string): Promise<boolean> {
  return Boolean(await db.getFirstAsync<{ id: string }>('SELECT id FROM categories WHERE id=?', id));
}

export async function replaceCategory(db: SQLiteDatabase, content: CategoryContent): Promise<ImportResult> {
  const validation = validateCategoryContent(content);
  if (!validation.ok) {
    const summary = validation.issues.slice(0, 12).map(item => `${item.path}: ${item.message}`).join('\n');
    throw new Error(`Cannot import invalid category ${content.category?.id ?? '(unknown)'}:\n${summary}`);
  }
  let preservedProgress = 0;
  let removedProgress = 0;
  await db.withTransactionAsync(async () => {
    const categoryId = content.category.id;
    const exists = await db.getFirstAsync<{ id: string }>('SELECT id FROM categories WHERE id=?', categoryId);
    const oldRows = exists ? await db.getAllAsync<{ id: string; bookmarked: number; attempts: number; correct_answers: number; last_answered_at: string | null }>(
      'SELECT q.id,COALESCE(p.bookmarked,0) AS bookmarked,COALESCE(p.attempts,0) AS attempts,COALESCE(p.correct_answers,0) AS correct_answers,p.last_answered_at FROM questions q LEFT JOIN question_progress p ON p.question_id=q.id WHERE q.category_id=?', categoryId,
    ) : [];
    const newIds = new Set(content.questions.map(question => question.id));
    const preserved = new Map(oldRows.filter(row => newIds.has(row.id)).map(row => [row.id, row]));
    preservedProgress = [...preserved.values()].filter(row => row.bookmarked || row.attempts || row.correct_answers || row.last_answered_at).length;
    removedProgress = oldRows.filter(row => !newIds.has(row.id) && (row.bookmarked || row.attempts || row.correct_answers || row.last_answered_at)).length;

    if (exists) {
      await db.runAsync('DELETE FROM question_progress WHERE question_id IN (SELECT id FROM questions WHERE category_id=?)', categoryId);
      await db.runAsync('DELETE FROM questions WHERE category_id=?', categoryId);
      const oldTopics = await db.getAllAsync<{ id: string }>('SELECT id FROM topics WHERE category_id=?', categoryId);
      for (const topic of oldTopics) await db.runAsync('DELETE FROM sections WHERE topic_id=?', topic.id);
      await db.runAsync('DELETE FROM topics WHERE category_id=?', categoryId);
      await db.runAsync(
        'UPDATE categories SET title=?,content_version=?,blueprint_id=?,blueprint_version=?,effective_from=?,blueprint_json=?,mock_exam_defaults_json=? WHERE id=?',
        content.category.title, content.category.contentVersion, content.category.blueprint?.examCode ?? null,
        content.category.blueprint?.guideVersion ?? null, content.category.blueprint?.effectiveFrom ?? null,
        content.category.blueprint ? JSON.stringify(content.category.blueprint) : null, content.category.mockExamDefaults ? JSON.stringify(content.category.mockExamDefaults) : null, categoryId,
      );
    } else {
      await db.runAsync(
        'INSERT INTO categories(id,title,content_version,blueprint_id,blueprint_version,effective_from,blueprint_json,mock_exam_defaults_json) VALUES(?,?,?,?,?,?,?,?)',
        categoryId, content.category.title, content.category.contentVersion, content.category.blueprint?.examCode ?? null,
        content.category.blueprint?.guideVersion ?? null, content.category.blueprint?.effectiveFrom ?? null,
        content.category.blueprint ? JSON.stringify(content.category.blueprint) : null, content.category.mockExamDefaults ? JSON.stringify(content.category.mockExamDefaults) : null,
      );
    }

    const sourceMap = new Map((content.sources ?? []).map(source => [source.id, source]));
    for (const topic of content.topics) {
      await db.runAsync(
        'INSERT INTO topics(id,category_id,title,sort_order,weight_percent,description) VALUES(?,?,?,?,?,?)',
        topic.id, categoryId, topic.title, topic.sortOrder ?? 0, topic.weightPercent ?? 0, topic.description ?? '',
      );
      for (const section of topic.sections) {
        const sourceRefs = section.sourceRefs?.length ? section.sourceRefs : (section.sourceIds ?? []).map(id => sourceMap.get(id)).filter(Boolean);
        await db.runAsync(
          'INSERT INTO sections(topic_id,id,title,sort_order,description,lesson_json,source_refs_json) VALUES(?,?,?,?,?,?,?)',
          topic.id, section.id, section.title, section.sortOrder ?? 0, section.description ?? '',
          section.lesson ? JSON.stringify(section.lesson) : null, JSON.stringify(sourceRefs),
        );
      }
    }
    for (const q of content.questions) {
      const sourceRefs = (q.sourceIds ?? []).map(id => sourceMap.get(id)).filter(Boolean);
      const answerCount = Array.isArray(q.correctAnswer) ? q.correctAnswer.length : 1;
      await db.runAsync(
        'INSERT INTO questions(id,category_id,topic_id,section_id,type,prompt,options_json,correct_answer_json,explanation,difficulty,purpose,select_count,option_rationales_json,source_refs_json,mock_eligible,review_status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        q.id, categoryId, q.topicId, q.sectionId, q.type, q.prompt, JSON.stringify(q.options), JSON.stringify(q.correctAnswer),
        q.explanation, q.difficulty, q.purpose ?? 'exam-practice', q.selectCount ?? answerCount,
        JSON.stringify(q.optionRationales ?? {}), JSON.stringify(sourceRefs), q.mockEligible ?? ((q.purpose ?? 'exam-practice') === 'exam-practice' ? 1 : 0), q.reviewStatus ?? 'not-reviewed',
      );
      const old = preserved.get(q.id);
      if (old) await db.runAsync('INSERT INTO question_progress(question_id,attempts,correct_answers,bookmarked,last_answered_at) VALUES(?,?,?,?,?)', q.id, old.attempts, old.correct_answers, old.bookmarked, old.last_answered_at);
    }
  });
  await ensureDefaultMockExamProfiles(db);
  return { preservedProgress, removedProgress };
}
