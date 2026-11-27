#!/usr/bin/env python3
"""Verify repaired E01-E05 collection records against the immutable baseline, audits and ledger."""
from __future__ import annotations
import csv, hashlib, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COLLECTION = ROOT / 'src/content/claude-certified-developer-foundations.json'
BASELINE = ROOT / 'docs/review/baseline/CCDV-F-v1.2-provisional-baseline.json'
TRACKER = ROOT / 'docs/review/CCDV-F-v1.2-provisional-question-review-tracker.csv'
LEDGER = ROOT / 'docs/review/CCDV-F-v1.2-collection-repair-ledger.csv'


def canonical_hash(value: object) -> str:
    payload = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    return hashlib.sha256(payload.encode('utf-8')).hexdigest()


def read_csv(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    with path.open(encoding='utf-8-sig', newline='') as handle:
        reader = csv.DictReader(handle)
        return list(reader.fieldnames or []), list(reader)


def main() -> int:
    collection = json.loads(COLLECTION.read_text(encoding='utf-8'))
    baseline = json.loads(BASELINE.read_text(encoding='utf-8'))
    live = {item['id']: item for item in collection['questions']}
    original = {item['id']: item for item in baseline['provisionalQuestions']}
    _, tracker_rows = read_csv(TRACKER)
    _, ledger_rows = read_csv(LEDGER)
    tracker = {row['question_id']: row for row in tracker_rows}
    ledger = {row['question_id']: row for row in ledger_rows}
    issues: list[str] = []
    checked = 0

    if len(original) != 1219:
        issues.append(f'baseline has {len(original)} provisional questions, expected 1219')
    if not set(original).issubset(live):
        issues.append('one or more baseline questions are missing from the live collection')
    if len(tracker) != 1219:
        issues.append(f'tracker has {len(tracker)} question rows, expected 1219')
    if len(ledger) != 1219:
        issues.append(f'repair ledger has {len(ledger)} question rows, expected 1219')

    for number in list(range(1, 101)) + list(range(101, 141)):
        qid = f'exam-{number:04d}'
        batch = f'E{(number - 1) // 25 + 1:02d}' if number <= 100 else 'E05'
        live_record = live.get(qid)
        baseline_record = original.get(qid)
        if live_record is None or baseline_record is None:
            issues.append(f'{qid}: missing baseline or live record')
            continue
        audit_path = ROOT / f'docs/review/repairs/{batch}/{qid}.json'
        if not audit_path.is_file():
            issues.append(f'{qid}: audit file missing')
            continue
        audit = json.loads(audit_path.read_text(encoding='utf-8'))
        before_hash = canonical_hash(baseline_record)
        after_hash = canonical_hash(live_record)
        if audit.get('before') != baseline_record:
            issues.append(f'{qid}: audit before-image differs from immutable baseline')
        if audit.get('baselineRecordSha256') != before_hash:
            issues.append(f'{qid}: baseline hash mismatch in audit')
        if audit.get('after') != live_record:
            issues.append(f'{qid}: audit after-image differs from live collection')
        if audit.get('revisedRecordSha256') != after_hash:
            issues.append(f'{qid}: revised hash mismatch in audit')
        if live_record.get('mockEligible') is not False:
            issues.append(f'{qid}: mockEligible is not false')
        if live_record.get('reviewStatus') != 'legacy-provisional':
            issues.append(f'{qid}: reviewStatus is not legacy-provisional')
        if len(live_record.get('options', [])) != 4:
            issues.append(f'{qid}: expected four answer options')
        if set(live_record.get('optionRationales', {})) != {'A', 'B', 'C', 'D'}:
            issues.append(f'{qid}: missing option rationales')
        source_ids = live_record.get('sourceIds', [])
        source_catalogue = {source['id']: source for source in collection.get('sources', [])}
        for source_id in source_ids:
            if source_id not in source_catalogue:
                issues.append(f'{qid}: source {source_id} missing from source catalogue')
        evidence_ids = {entry.get('sourceId') for entry in audit.get('sourceEvidence', [])}
        if evidence_ids != set(source_ids):
            issues.append(f'{qid}: audit source evidence does not match live source IDs')

        trow = tracker.get(qid)
        lrow = ledger.get(qid)
        if not trow or not lrow:
            issues.append(f'{qid}: tracker or ledger row missing')
        else:
            if trow.get('collection_repair_status') != 'repaired-pending-independent-verification':
                issues.append(f'{qid}: tracker repair status incorrect')
            if trow.get('post_revision_independent_verification') != 'PENDING':
                issues.append(f'{qid}: tracker verification status is not pending')
            if trow.get('mock_release_status') != 'blocked-until-independent-verification-and-adjudication':
                issues.append(f'{qid}: tracker mock-release gate is incorrect')
            if trow.get('working_prompt') != live_record.get('prompt'):
                issues.append(f'{qid}: tracker working prompt is stale')
            if trow.get('working_domain') != live_record.get('topicId'):
                issues.append(f'{qid}: tracker working domain is stale')
            if trow.get('working_objective') != live_record.get('sectionId'):
                issues.append(f'{qid}: tracker working objective is stale')
            expected_sources = ';'.join(source_ids)
            if trow.get('working_source_ids') != expected_sources:
                issues.append(f'{qid}: tracker working source IDs are stale')
            if lrow.get('revised_record_sha256') != after_hash:
                issues.append(f'{qid}: ledger revised hash mismatch')
            if lrow.get('repair_status') != 'repaired-pending-post-revision-independent-verification':
                issues.append(f'{qid}: ledger repair status incorrect')
            if lrow.get('post_revision_independent_verification') != 'PENDING':
                issues.append(f'{qid}: ledger verification status is not pending')
            if lrow.get('mock_eligible', '').lower() != 'false':
                issues.append(f'{qid}: ledger mock_eligible is not false')
        checked += 1

    print(json.dumps({
        'repairedQuestionsAudited': checked,
        'baselineQuestions': len(original),
        'trackerRows': len(tracker),
        'ledgerRows': len(ledger),
        'postRevisionIndependentVerification': '0/140 pending',
        'mockPromotions': 0,
        'issues': len(issues),
        'issueDetails': issues[:50]
    }, indent=2))
    return 1 if issues else 0


if __name__ == '__main__':
    raise SystemExit(main())
