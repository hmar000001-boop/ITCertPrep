#!/usr/bin/env python3
"""Merge the full legacy CCDV-F bank with the December 2026 aligned additions.

The legacy bank is retained for breadth and continuity. Legacy questions are
explicitly marked provisional and excluded from mock-exam sampling until their
keys/rationales receive item-level expert review. The newly authored December
blueprint pool supplies mock-eligible items.
"""
from __future__ import annotations
import json, re, hashlib, itertools, collections
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
LEGACY = ROOT / 'docs/source/claude-developer-foundations-complete-v2.json'
DECEMBER = ROOT / 'docs/generated/claude-certified-developer-foundations-dec-2026-additions.json'
OUT = ROOT / 'src/content/claude-certified-developer-foundations.json'
REPORT = ROOT / 'docs/CCDV-F-Dec-2026-full-bank-merge-report.json'

GUIDE_URL = 'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf'
GUIDE_ID = 'exam-guide-v1-1'

# Old skill to December objective mapping. Keyword overrides below split old
# broad skills where the revised guide introduced more precise objectives.
BASE_MAP = {
 'agents-workflows:agent-architecture': ('agents-workflows','architecture-runtime-selection'),
 'agents-workflows:agent-construction': ('agents-workflows','agent-sdk-construction-hooks'),
 'agents-workflows:agent-patterns': ('agents-workflows','agent-pattern-diagnosis'),
 'applications-integration:requirements': ('applications-integration','application-boundaries-surfaces'),
 'applications-integration:lifecycle': ('applications-integration','configuration-sdlc'),
 'applications-integration:api-mechanics': ('applications-integration','messages-api-mechanics'),
 'applications-integration:software-engineering': ('applications-integration','configuration-sdlc'),
 'applications-integration:application-design': ('applications-integration','application-boundaries-surfaces'),
 'applications-integration:configuration': ('applications-integration','configuration-sdlc'),
 'claude-code:code-operation': ('claude-code','claude-code-operation'),
 'eval-debug:debugging': ('eval-testing-debugging','failure-mode-diagnosis'),
 'model-selection:llm-fundamentals': ('model-selection-optimization','generation-mechanics-options'),
 'model-selection:technical-fundamentals': ('model-selection-optimization','generation-mechanics-options'),
 'model-selection:model-tradeoffs': ('model-selection-optimization','model-tier-release-planning'),
 'model-selection:cost-tokens': ('model-selection-optimization','cost-diagnosis-optimization'),
 'prompt-context:context-engineering': ('prompt-context-engineering','context-management-long-sessions'),
 'prompt-context:prompt-engineering': ('prompt-context-engineering','prompt-revision'),
 'prompt-context:output-handling': ('prompt-context-engineering','structured-output-defensive-parsing'),
 'security-safety:application-security': ('security-safety','prompt-injection-jailbreak-defense'),
 'security-safety:guardrails': ('security-safety','deterministic-guardrails-least-privilege'),
 'security-safety:hooks': ('security-safety','deterministic-guardrails-least-privilege'),
 'security-safety:identity-secrets': ('security-safety','api-key-credential-handling'),
 'tools-mcps:tool-implementation': ('tools-mcp','tool-design-response-shaping'),
 'tools-mcps:mcp-development': ('tools-mcp','mcp-server-development-integration'),
 'tools-mcps:customization': ('tools-mcp','capability-mechanism-selection'),
}

# Ambiguous or duplicated exam stems are rewritten to make the keyed concept
# explicit. This repairs the identified mismatches and removes repeated stems.
PROMPT_REWRITES = {
 'exam-0002': 'A production agent only needs a destructive action for one narrow workflow. Which permission principle should govern the agent? Select 1 response.',
 'exam-0010': 'A team is deciding whether to use a dynamic agent architecture and a supervisor to coordinate specialists. Which TWO statements accurately describe the tradeoffs and coordination pattern? Select 2 responses.',
 'exam-0003': 'Three independent research workstreams can proceed without shared intermediate state. Which delegation approach can reduce elapsed time while keeping their work separate? Select 1 response.',
 'exam-0026': 'A scripted dynamic workflow must start three independent specialist tasks concurrently and wait for all of them before continuing. Which orchestration primitive fits? Select 1 response.',
 'exam-0037': 'A Messages API response contains several tool_use blocks for independent functions. Which behavior can the model request in one assistant turn? Select 1 response.',
 'exam-0044': 'A client must prevent Claude from requesting parallel tool calls because the available operations have ordering dependencies. Which tool-use control is designed for that constraint? Select 1 response.',
 'exam-0046': 'A specialist task generates verbose logs and should not inherit the main agent’s full working context. Which subagent behavior provides that isolation? Select 1 response.',
 'exam-0041': 'A client tool loop receives a response whose stop_reason is end_turn. What should the application do? Select 1 response.',
 'exam-0042': 'A client tool loop receives a response whose stop_reason is tool_use. What should the application do next? Select 1 response.',
 'exam-0071': 'A service must process hundreds of thousands of non-urgent requests overnight, and immediate interactive responses are unnecessary. Which API strategy best fits the workload? Select 1 response.',
 'exam-0078': 'An application submits a collection of independent requests for asynchronous processing and retrieves their results later. Which Messages API capability is intended for this pattern? Select 1 response.',
 'exam-0081': 'A cost report shows that a high-volume offline workload can tolerate delayed results. Which documented pricing characteristic makes the Batch API attractive? Select 1 response.',
 'exam-0073': 'A service repeatedly sends an unchanged policy prefix followed by changing questions. Which API feature reduces repeated processing of that stable prefix? Select 1 response.',
 'exam-0083': 'A cost analyst needs to distinguish newly processed input from cache creation and cache reads. Which usage fields should the analyst inspect? Select 1 response.',
 'exam-0082': 'A Messages API response can finish naturally, reach its output limit, or request tools. Which response field communicates these distinct completion states? Select 1 response.',
 'exam-0084': 'A streaming client must know when the complete streamed message—not merely one content block—has ended. Which event marks that terminal boundary? Select 1 response.',
 'exam-0089': 'A response stops because the configured output-token ceiling is reached. Which stop reason should the application expect? Select 1 response.',
 'exam-0183': 'A developer is tuning a supported model’s effort setting rather than changing the model tier. Which behavior does this setting control? Select 1 response.',
 'exam-0227': 'A long-running agent is near its context limit and needs to continue while replacing older conversation history with a compact summary. Which technique fits? Select 1 response.',
 'exam-0231': 'A request needs the platform to compact an ongoing conversation so older turns are summarized and the current task can continue. Which capability is relevant? Select 1 response.',
 'exam-0238': 'A prompt uses examples for a structured extraction task. What should the examples demonstrate to teach the intended input-to-output pattern? Select 1 response.',
 'exam-0251': 'A prompt revision must improve generalization across different valid inputs rather than teach one narrow example. How should few-shot examples be selected? Select 1 response.',
 'exam-0256': 'A downstream service requires a response with a predictable machine-readable shape. Which API mechanism constrains the generated structure before application validation? Select 1 response.',
 'exam-0257': 'A model returns syntactically valid JSON, but downstream business rules may still be violated. What additional control is required? Select 1 response.',
 'exam-0260': 'An application must protect a sensitive action after authenticating a user and must also process untrusted text that may contain adversarial instructions. Which TWO security concerns require explicit controls? Select 2 responses.',
 'exam-0262': 'A user is already authenticated. The application now checks which sensitive operations that user is permitted to perform. Which control makes this second decision? Select 1 response.',
 'exam-0269': 'An application has established a caller’s identity and now evaluates the caller’s role against a requested resource. Which security decision is being made? Select 1 response.',
 'exam-0270': 'A production AI application needs monitoring that can detect suspicious tool activity and support incident investigation. Which TWO controls directly support that requirement? Select 2 responses.',
 'exam-0275': 'A tool executes untrusted code in a sandbox. Which TWO security properties should remain in place to limit the impact of a compromise? Select 2 responses.',
 'exam-0282': 'A backend sends a direct authenticated request to Anthropic’s API using an API key. Which HTTP authorization header format carries that credential? Select 1 response.',
 'exam-0284': 'A mobile application needs Claude access but must not expose an Anthropic API key to users or ship a long-lived credential in the client. Which architecture best meets this requirement? Select 1 response.',
 'exam-0285': 'A team is specifying a production tool that can modify customer records. Which TWO elements belong in a safe tool contract and execution flow? Select 2 responses.',
 'exam-0288': 'Two tool calls update independent resources and have no ordering dependency. Which behavior can reduce elapsed time? Select 1 response.',
 'exam-0296': 'Two tool calls update the same resource and must execute in order. What should the application do to prevent unsafe concurrent execution? Select 1 response.',
 'exam-0297': 'A Claude response requests a server-side tool that is provided by Anthropic’s server-tool environment. Where is that tool executed? Select 1 response.',
 'exam-0298': 'Claude returns a tool_use block for a client-side function implemented by the application. What must the application do before Claude can continue? Select 1 response.',
 'exam-0302': 'A client needs to discover reusable prompt templates exposed by an MCP server. Which MCP primitive provides those templates? Select 1 response.',
 'exam-0303': 'An MCP client wants to discover which reusable prompt templates an MCP server makes available. Which protocol request is used? Select 1 response.',
}

# Specific answer-key/scenario corrections identified in the first audit.
OPTION_REWRITES = {
 'exam-0262': {'a': 'Authorization determines which actions an authenticated caller may perform.'},
 'exam-0270': {'b': 'Security monitoring should capture relevant tool denials and high-risk action outcomes without recording secrets.'},
 'exam-0275': {'b': 'Authorization checks must remain enforced even when a tool executes inside a sandbox.'},
 'exam-0284': {'a': 'Keep the Anthropic credential on a trusted backend and route mobile requests through that server-side proxy.'},
 'exam-0296': {'b': 'Serialize dependent calls in the application or use a resource lock so conflicting mutations cannot run concurrently.'},
 'exam-0298': {'a': 'The application executes the requested function and returns its result in a tool_result block.'},
}
EXPLANATION_REWRITES = {
 'exam-0262': 'Authorization is the second decision: it evaluates what an already authenticated identity may access or do. Authentication alone does not grant permission to perform every action.',
 'exam-0270': 'Security monitoring needs actionable, privacy-preserving signals. Tool denials and high-risk action outcomes help detect suspicious activity and reconstruct incidents; secrets must not be copied into logs.',
 'exam-0275': 'Sandboxing limits the execution environment, but it does not establish that the caller is allowed to perform the operation. Keep authorization checks in force as a separate control.',
 'exam-0284': 'A mobile client is not a trusted place to keep a long-lived Anthropic API key. The app should authenticate the user to its own backend, which keeps the Anthropic credential server-side and forwards permitted requests.',
 'exam-0296': 'Parallel execution is useful for independent operations. Calls with dependencies or shared mutable resources should be serialized or protected with an application-level lock.',
 'exam-0298': 'For a client-side tool, the application is responsible for executing the requested function. It then sends the tool_result back to Claude in the next message so the model can continue.',
}

KEYWORD_RULES = [
 ('grounding-source-citation', r'citation|cite\b|ground(?:ing)?|retriev|corpus|supplied document|not found|source attribution|source.*document'),
 ('context-management-long-sessions', r'context window|context limit|context bloat|context rot|compaction|prun(?:e|ing)|long.running|subagent isolation|fresh session|conversation history'),
 ('claude-code-customization', r'\bskill\b|\bskills\b|plugin|rules? file|slash command|customiz|extension|packag(?:e|ing) for distribution'),
 ('evaluation-design', r'\beval(?:uation)?\b|golden set|llm.as.judge|judge harness|human.label|regression (?:test|evaluation)|behavioral check|metric'),
 ('integration-resilience', r'retry|fallback|rate limit|overloaded|timeout|invalid request|stream(?:ing)? event|terminal event|files api|ingestion|transport error|error handling|error semantics'),
 ('messages-api-mechanics', r'messages api|stop_reason|stop reason|tool_use|tool_result|streaming|vision|image input|prompt cach|batch api|thinking|structured output|token usage|request header|response header'),
 ('configuration-sdlc', r'ci\b|continuous integration|deployment|version control|git|branch|release|configuration|settings\.json|claude\.md|model pin|prompt version|lifecycle|testing environment'),
 ('application-boundaries-surfaces', r'user intent|untrusted content|instruction hierarchy|application boundary|surface behavior|system prompt|user prompt|schema|session|requirements|requirements|data contract|rest api|json'),
 ('failure-mode-diagnosis', r'hallucin|refusal|under.act|format drift|inconsistent output|debug|trace|reproduc|failure mode|root cause|error type'),
 ('generation-mechanics-options', r'token|context window|sampling|temperature|nondetermin|adaptive thinking|effort|thinking budget|generation'),
 ('model-tier-release-planning', r'model tier|model selection|model choice|model release|model version|model pin|capability.*latency|latency.*cost|quality.*cost'),
 ('cost-diagnosis-optimization', r'cost|pricing|batch discount|token budget|cache read|cache creation|cache breakpoint|prompt caching|batch processing'),
 ('prompt-revision', r'prompt|few.shot|zero.shot|one.shot|example|instruction clarity|input sanitiz|prompt revision'),
 ('structured-output-defensive-parsing', r'json|schema|structured output|parsing|parse|validation|malformed|machine.readable|format constraint'),
 ('prompt-injection-jailbreak-defense', r'prompt injection|jailbreak|untrusted page|indirect prompt|malicious instruction|data exfiltration'),
 ('api-key-credential-handling', r'api key|credential|bearer token|authentication|authorization|secret|rotation|workspace.scoped|admin key|environment separation'),
 ('deterministic-guardrails-least-privilege', r'guardrail|least privilege|permission|approval|human confirm|hook|sandbox|sandboxing|destructive action|access control|monitoring|security log'),
 ('tool-design-response-shaping', r'tool|tool_use|tool result|function schema|function call|parameter|parallel|execution side|response shaping|approval pattern'),
 ('mcp-server-development-integration', r'mcp|model context protocol|stdio|http transport|server development|resources/list|prompts/list|tools/list'),
 ('capability-mechanism-selection', r'built.in tool|custom tool|skill|plugin|mcp server|capability mechanism|agentic framework'),
]


def norm(s: str) -> str:
    return re.sub(r'\s+', ' ', (s or '').strip().lower())


def choose_objective(q: dict, old_section: str) -> tuple[str, str]:
    topic, section = BASE_MAP[old_section]
    text = ' '.join([q.get('prompt',''), q.get('explanation',''), ' '.join(o.get('text','') for o in q.get('options',[])), q.get('source','')]).lower()
    # Only classify within the skill families split by the December blueprint.
    if old_section in {'applications-integration:requirements','applications-integration:application-design'}:
        if re.search(r'api|stream|tool_use|stop_reason|vision|batch|cache|file(?:s)? api|prompt cach', text):
            section = 'messages-api-mechanics'
        elif re.search(r'retry|fallback|rate limit|overloaded|timeout|invalid request|stream event|terminal event|degraded|error class', text):
            section = 'integration-resilience'
        elif re.search(r'claude\.md|settings\.json|model pin|prompt version|plugin dependenc|ci/cd|release', text):
            section = 'configuration-sdlc'
        elif re.search(r'ground|citation|retriev|supplied document|source reference', text):
            section = 'grounding-source-citation'
    elif old_section == 'applications-integration:software-engineering':
        if re.search(r'retry|fallback|rate limit|overloaded|timeout|debug|api error|http error|integration failure', text):
            section = 'integration-resilience'
        else:
            section = 'configuration-sdlc'
    elif old_section == 'claude-code:code-operation':
        if re.search(r'\bskill\b|plugin|rules? file|slash command|hook|subagent|extension|packag', text):
            section = 'claude-code-customization'
    elif old_section == 'eval-debug:debugging':
        if re.search(r'\beval(?:uation)?\b|golden set|llm.as.judge|human.label|regression|metric|behavioral check', text):
            section = 'evaluation-design'
    elif old_section == 'prompt-context:context-engineering':
        if re.search(r'citation|cite\b|ground|retriev|corpus|supplied document|not found|source', text):
            section = 'grounding-source-citation'
    elif old_section == 'security-safety:application-security':
        if re.search(r'api key|credential|bearer token|authentication|authorization|secret|rotation|workspace.scoped', text):
            section = 'api-key-credential-handling'
        elif re.search(r'least privilege|permission|approval|hook|sandbox|guardrail', text):
            section = 'deterministic-guardrails-least-privilege'
    elif old_section == 'tools-mcps:tool-implementation':
        if re.search(r'built.in tool|custom tool|skill|plugin|mcp server|capability mechanism', text):
            section = 'capability-mechanism-selection'
    # Do not allow rules to cross domain boundaries accidentally.
    domain_by_objective = {
      'architecture-runtime-selection':'agents-workflows','agent-sdk-construction-hooks':'agents-workflows','agent-pattern-diagnosis':'agents-workflows',
      'messages-api-mechanics':'applications-integration','application-boundaries-surfaces':'applications-integration','configuration-sdlc':'applications-integration','integration-resilience':'applications-integration',
      'claude-code-operation':'claude-code','claude-code-customization':'claude-code','evaluation-design':'eval-testing-debugging','failure-mode-diagnosis':'eval-testing-debugging',
      'generation-mechanics-options':'model-selection-optimization','model-tier-release-planning':'model-selection-optimization','cost-diagnosis-optimization':'model-selection-optimization',
      'context-management-long-sessions':'prompt-context-engineering','prompt-revision':'prompt-context-engineering','structured-output-defensive-parsing':'prompt-context-engineering','grounding-source-citation':'prompt-context-engineering',
      'prompt-injection-jailbreak-defense':'security-safety','deterministic-guardrails-least-privilege':'security-safety','api-key-credential-handling':'security-safety',
      'tool-design-response-shaping':'tools-mcp','mcp-server-development-integration':'tools-mcp','capability-mechanism-selection':'tools-mcp'}
    return domain_by_objective[section], section


def make_source_id(url: str) -> str:
    slug = re.sub(r'[^a-z0-9]+','-',urlparse(url).path.lower()).strip('-')[-36:]
    return 'legacy-' + (slug or hashlib.sha1(url.encode()).hexdigest()[:10]) + '-' + hashlib.sha1(url.encode()).hexdigest()[:6]


def shuffle_relabel(q: dict, counts: collections.Counter, multi_counts: collections.Counter) -> dict:
    options = list(q['options'])
    old_ids = [str(o['id']) for o in options]
    correct_old = q['correctAnswer']
    correct_ids = list(correct_old) if isinstance(correct_old, list) else [correct_old]
    if len(options) != 4:
        raise ValueError(f"{q['id']}: expected four choices, got {len(options)}")
    if any(x not in old_ids for x in correct_ids):
        raise ValueError(f"{q['id']}: correct answer does not match option")
    labels = ['A','B','C','D']
    if len(correct_ids) == 1:
        target = labels[counts[q.get('purpose','exam-practice')] % 4]
        counts[q.get('purpose','exam-practice')] += 1
        distractors = [o for o in options if o['id'] not in correct_ids]
        seed = int(hashlib.sha256(q['id'].encode()).hexdigest()[:8],16)
        # Deterministically rotate distractor order without coupling answer position.
        shift = seed % len(distractors)
        distractors = distractors[shift:] + distractors[:shift]
        ordered = [None] * 4
        ordered[labels.index(target)] = next(o for o in options if o['id'] == correct_ids[0])
        rest = iter(distractors)
        for i in range(4):
            if ordered[i] is None: ordered[i] = next(rest)
    else:
        combos = list(itertools.combinations(labels, len(correct_ids)))
        combo = combos[multi_counts[len(correct_ids)] % len(combos)]
        multi_counts[len(correct_ids)] += 1
        correct_opts = [next(o for o in options if o['id'] == x) for x in correct_ids]
        distractors = [o for o in options if o['id'] not in correct_ids]
        seed = int(hashlib.sha256(q['id'].encode()).hexdigest()[:8],16)
        shift = seed % len(distractors)
        distractors = distractors[shift:] + distractors[:shift]
        ordered = [None] * 4
        for label, opt in zip(combo, correct_opts): ordered[labels.index(label)] = opt
        rest = iter(distractors)
        for i in range(4):
            if ordered[i] is None: ordered[i] = next(rest)
    id_map = {old['id']: labels[i] for i, old in enumerate(ordered)}
    # Re-map each selected answer using the *new* option order.
    new_answer_ids = [id_map[x] for x in correct_ids]
    q['options'] = [{'id': labels[i], 'text': ordered[i]['text']} for i in range(4)]
    q['correctAnswer'] = new_answer_ids if isinstance(correct_old, list) else new_answer_ids[0]
    if q.get('optionRationales'):
        q['optionRationales'] = {id_map[k]: v for k, v in q['optionRationales'].items() if k in id_map}
    return q


def main():
    legacy = json.loads(LEGACY.read_text(encoding='utf-8-sig'))
    dec = json.loads(DECEMBER.read_text(encoding='utf-8-sig'))
    data = json.loads(json.dumps(dec))
    data['category']['contentVersion'] = 6
    data['category']['mockExamDefaults'] = {
      'questionCount': 70, 'durationMinutes': 120, 'selectionStrategy': 'domain-weighted',
      'description': 'Defaults for this CCDV-F guide version; editable in the category mock-exam settings.'
    }
    sources = {s['id']:s for s in data['sources']}
    by_url = {s['url']:s['id'] for s in data['sources']}
    old_guide_url = next((s for s in legacy['questions'] if 'Exam_Guide.pdf' in s.get('source','')), {}).get('source')
    # Source ids for technical pages are reused where available. Legacy references
    # not in the new catalogue are preserved but marked for current verification.
    old_questions = []
    duplicate_learning_removed = []
    seen_learning = {}
    for original in legacy['questions']:
        q = json.loads(json.dumps(original))
        old_topic = q['topicId']
        old_section = q['sectionId']
        if old_section.startswith('applications-integration:') or old_section.startswith('agents-workflows:') or old_section.startswith('claude-code:') or old_section.startswith('eval-debug:') or old_section.startswith('model-selection:') or old_section.startswith('prompt-context:') or old_section.startswith('security-safety:') or old_section.startswith('tools-mcps:'):
            new_domain, new_obj = choose_objective(q, old_section)
        else:
            raise ValueError(f"Unknown legacy section {old_section}")
        q['topicId'] = new_domain
        q['sectionId'] = new_obj
        q['purpose'] = 'exam-practice' if old_topic == 'exam-practice' else 'knowledge-check'
        q['mockEligible'] = False
        q['reviewStatus'] = 'legacy-provisional'
        q['legacyQuestionId'] = q['id']
        q.pop('topicIdLegacy', None)
        q.pop('sectionIdLegacy', None)
        if q['purpose'] == 'exam-practice':
            if q['type'] not in {'single-choice','multiple-response'}:
                q['type'] = 'single-choice'
            n = len(q['correctAnswer']) if isinstance(q['correctAnswer'],list) else 1
            # The revised official format requires the number of responses on every item.
            suffix = f" Select {n} response{'s' if n != 1 else ''}."
            q['prompt'] = q.get('prompt','').strip()
            q['prompt'] = re.sub(r'\s*Select \d+ responses?\.?$', '', q['prompt'], flags=re.I)
            q['prompt'] = re.sub(r'\s*Which (?:option|answer) is the (?:BEST|best) answer\??$', '', q['prompt'], flags=re.I)
            q['prompt'] = q['prompt'].rstrip(' .?') + '.' + suffix
            if q['id'] in PROMPT_REWRITES:
                q['prompt'] = PROMPT_REWRITES[q['id']]
            for old_id, text in OPTION_REWRITES.get(q['id'],{}).items():
                for opt in q['options']:
                    if opt['id'] == old_id: opt['text'] = text
            if q['id'] in EXPLANATION_REWRITES:
                q['explanation'] = EXPLANATION_REWRITES[q['id']]
        else:
            k = norm(q['prompt'])
            if k in seen_learning:
                duplicate_learning_removed.append({'removed':q['id'],'kept':seen_learning[k],'prompt':q['prompt']})
                continue
            seen_learning[k] = q['id']
        # Legacy guide source is replaced with the December guide; technical
        # sources are retained as separate official references.
        source_url = q.pop('source', None)
        source_ids = [GUIDE_ID]
        if source_url and source_url != old_guide_url:
            sid = by_url.get(source_url)
            if sid is None:
                sid = make_source_id(source_url)
                if sid not in sources:
                    host = urlparse(source_url).hostname or ''
                    path = urlparse(source_url).path
                    title = path.rstrip('/').split('/')[-1].replace('-', ' ').replace('_',' ').strip() or host
                    sources[sid] = {
                      'id': sid, 'title': title[:90], 'url': source_url,
                      'version': 'Official technical documentation; legacy bank reference, re-verification required',
                      'scope': 'Original question technical reference; retain as a provenance pointer, not an assertion of current API behaviour.',
                      'verifiedAt': '2026-11-27', 'verificationStatus':'legacy-needs-reverification'
                    }
                    by_url[source_url] = sid
            if sid != GUIDE_ID: source_ids.append(sid)
        q['sourceIds'] = list(dict.fromkeys(source_ids))
        q.pop('sourceRefs',None)
        # Keep legacy questions visible for study, but not eligible for timed mocks.
        old_questions.append(q)

    # Merge in the objective-specific December items. Those are the sole mock
    # pool until the legacy pool has completed item-level human QA.
    merged = old_questions + json.loads(json.dumps(dec['questions']))
    for q in merged:
        if q.get('id','').startswith('ccd-v11-') or q.get('mockEligible') is True:
            q['mockEligible'] = bool(q.get('id','').startswith('ccd-v11-exam-') and q.get('purpose') == 'exam-practice')
            q['reviewStatus'] = 'december-blueprint-structured-review'
        else:
            q['mockEligible'] = False
            q['reviewStatus'] = q.get('reviewStatus','legacy-provisional')
        # Every exam-style item must tell the learner how many responses to select.
        if q.get('purpose') == 'exam-practice':
            n = len(q['correctAnswer']) if isinstance(q['correctAnswer'],list) else 1
            prompt = q['prompt'].strip()
            prompt = re.sub(r'\s*Select \d+ responses?\.?$', '', prompt, flags=re.I)
            q['prompt'] = prompt.rstrip() + f" Select {n} response{'s' if n != 1 else ''}."
            q['selectCount'] = n
        else:
            q['selectCount'] = len(q['correctAnswer']) if isinstance(q['correctAnswer'],list) else 1
        # All questions are explicitly anchored to the new official guide.
        sids = list(q.get('sourceIds') or [])
        if GUIDE_ID not in sids: sids.insert(0, GUIDE_ID)
        q['sourceIds'] = sids
        q.pop('source',None)

    # Rephrase known exam repeats, and remove exact duplicates still remaining
    # only when the duplicate was not given a question-specific rewrite.
    seen = {}
    unique = []
    exact_duplicate_removed = []
    for q in merged:
        key = (q.get('purpose'), norm(q.get('prompt','')))
        if key in seen:
            # Keep both if they're distinct IDs with explicit rewritten stems;
            # otherwise the repeated exact item provides no added learning value.
            exact_duplicate_removed.append({'removed':q['id'],'kept':seen[key],'prompt':q['prompt']})
            continue
        seen[key] = q['id']
        unique.append(q)
    merged = unique

    # Shuffle and relabel options across the *entire* bank, balancing correct
    # answer positions so learners cannot exploit answer-position bias.
    counts = collections.Counter()
    multi_counts = collections.Counter()
    final_questions = [shuffle_relabel(q, counts, multi_counts) for q in merged]

    # Ensure source references used by sections are expanded from the catalogue.
    for topic in data['topics']:
        for section in topic['sections']:
            section['sourceRefs'] = [sources[sid] for sid in section.get('sourceIds',[]) if sid in sources]

    data['sources'] = list(sources.values())
    data['questions'] = final_questions
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    per_domain = collections.Counter(q['topicId'] for q in final_questions)
    per_purpose = collections.Counter(q['purpose'] for q in final_questions)
    eligible = collections.Counter(q['topicId'] for q in final_questions if q.get('mockEligible'))
    type_counts = collections.Counter((q['purpose'],q['type']) for q in final_questions)
    pos = collections.Counter()
    mpos = collections.Counter()
    for q in final_questions:
        if isinstance(q['correctAnswer'],str): pos[(q['purpose'],q['correctAnswer'])]+=1
        else:
            for a in q['correctAnswer']: mpos[a]+=1
    report = {
      'legacyOriginalCount':len(legacy['questions']), 'legacyRetainedBeforeDedupe':len(old_questions),
      'legacyLearningDuplicatesRemoved':len(duplicate_learning_removed), 'exactDuplicatesRemovedAfterMerge':len(exact_duplicate_removed),
      'curatedDecemberAdditions':len(dec['questions']), 'finalQuestionCount':len(final_questions),
      'purposeCounts':dict(per_purpose), 'typeCounts':{f'{a}/{b}':v for (a,b),v in type_counts.items()},
      'domainCounts':dict(per_domain), 'mockEligibleByDomain':dict(eligible),
      'singleChoiceCorrectPositions':{f'{a}/{b}':v for (a,b),v in pos.items()}, 'multipleResponsePositionCounts':dict(mpos),
      'sourceCount':len(sources), 'legacyLearningDuplicateDetails':duplicate_learning_removed,
      'exactDuplicateDetails':exact_duplicate_removed,
      'mockPoolDisclosure':'Only December objective-specific additions are mock-eligible. Legacy items are preserved for ordinary study/practice but marked provisional and excluded until each is reviewed.'
    }
    REPORT.parent.mkdir(parents=True,exist_ok=True)
    REPORT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in report.items() if k not in {'legacyLearningDuplicateDetails','exactDuplicateDetails'}},indent=2))

if __name__ == '__main__': main()
