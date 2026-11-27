import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../components/ui';
import type { Answer, DbQuestion, SourceReference } from '../types/content';

interface SessionRow { id: string; origin: string; total: number; correct: number; created_at: string; mode: string; blueprint_version: string | null; profile_id: string | null; profile_name: string | null; duration_minutes: number | null; started_at: string | null }
interface StoredAnswer { question_id: string; answer_json: string; is_correct: number; question_snapshot_json: string | null; prompt?: string; type?: string; correct_answer_json?: string; options_json?: string; explanation?: string; difficulty?: string; topic_title?: string; source_refs_json?: string }
type ReviewQuestion = DbQuestion & { answer: Answer | null; isCorrect: boolean; displayOrder: number };

export default function ResultsScreen() {
  const params = useLocalSearchParams<{ sessionId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [session, setSession] = React.useState<SessionRow | null>(null);
  const [items, setItems] = React.useState<ReviewQuestion[]>([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    let active = true;
    (async () => {
      const row = await db.getFirstAsync<SessionRow>('SELECT * FROM quiz_sessions WHERE id=?', params.sessionId);
      if (!row) { if (active) { setSession(null); setLoading(false); } return; }
      const stored = await db.getAllAsync<StoredAnswer>(`SELECT a.question_id,a.answer_json,a.is_correct,a.question_snapshot_json,a.display_order,
        q.prompt,q.type,q.correct_answer_json,q.options_json,q.explanation,q.difficulty,q.source_refs_json,t.title AS topic_title
        FROM quiz_session_answers a
        LEFT JOIN questions q ON q.id=a.question_id
        LEFT JOIN topics t ON t.id=q.topic_id
        WHERE a.session_id=? ORDER BY a.display_order,a.question_id`, params.sessionId);
      const review = stored.flatMap((answer, index) => {
        try {
          const snapshot = answer.question_snapshot_json ? JSON.parse(answer.question_snapshot_json) as DbQuestion : null;
          const fallback: DbQuestion | null = answer.prompt && answer.type && answer.correct_answer_json && answer.options_json ? {
            id: answer.question_id, categoryId: '', topicId: '', topicTitle: answer.topic_title ?? 'Legacy question', sectionId: '',
            type: answer.type as DbQuestion['type'], prompt: answer.prompt,
            correctAnswer: JSON.parse(answer.correct_answer_json) as Answer,
            options: JSON.parse(answer.options_json), explanation: answer.explanation ?? '', difficulty: (answer.difficulty ?? 'intermediate') as DbQuestion['difficulty'],
            purpose: 'exam-practice', selectCount: answer.type === 'multiple-response' && Array.isArray(JSON.parse(answer.correct_answer_json) as Answer) ? (JSON.parse(answer.correct_answer_json) as string[]).length : 1,
            optionRationales: {}, sourceRefs: JSON.parse(answer.source_refs_json ?? '[]') as SourceReference[], mockEligible: false, reviewStatus: 'not-reviewed',
          } : null;
          const question = snapshot ?? fallback;
          if (!question) return [];
          const selected = JSON.parse(answer.answer_json) as Answer | null;
          return [{ ...question, answer: selected, isCorrect: Boolean(answer.is_correct), displayOrder: index }];
        } catch { return []; }
      });
      if (active) { setSession(row); setItems(review); setLoading(false); }
    })().catch(() => { if (active) { setSession(null); setLoading(false); } });
    return () => { active = false; };
  }, [db, params.sessionId]);

  if (loading) return <Page><Text style={{ color: colors.muted }}>Loading review…</Text></Page>;
  if (!session) return <Page><Title>Results unavailable</Title><Text style={{ color: colors.muted }}>This quiz session could not be found on this device.</Text><Button title="Back to categories" onPress={() => router.replace('/')} /></Page>;

  const total = session.total;
  const correct = session.correct;
  const answered = items.filter(item => item.answer !== null).length;
  const incorrect = Math.max(0, answered - correct);
  const unanswered = Math.max(0, total - answered);
  const percent = total ? Math.round(correct / total * 100) : 0;
  const formatAnswer = (question: DbQuestion, answer: Answer | null, correctAnswer = false) => {
    const value = correctAnswer ? question.correctAnswer : answer;
    if (value === null) return 'Not answered';
    if (question.type === 'true-false') return String(value);
    if (Array.isArray(value)) return value.map(id => question.options.find(option => option.id === id)?.text ?? id).join(', ') || 'Not answered';
    return question.options.find(option => option.id === value)?.text ?? 'Not answered';
  };
  const groups = new Map<string, { title: string; total: number; correct: number }>();
  for (const item of items) {
    const key = item.topicId || item.topicTitle || 'other';
    const group = groups.get(key) ?? { title: item.topicTitle || 'Domain', total: 0, correct: 0 };
    group.total += 1;
    group.correct += item.isCorrect ? 1 : 0;
    groups.set(key, group);
  }
  const origin = String(session.origin ?? '');
  const retry = () => {
    if (origin.startsWith('mock:')) {
      const [, categoryId, profileId] = origin.split(':');
      const resolvedProfile = profileId || session.profile_id || '';
      router.replace({ pathname: '/quiz', params: { categoryId, mode: 'mock', profileId: resolvedProfile } });
    } else {
      const parts = origin.split(':');
      const kind = parts[0];
      const retryPurpose = parts[parts.length - 1] === 'knowledge-check' ? 'knowledge-check' : 'exam-practice';
      router.replace(kind === 'category' ? { pathname: '/quiz', params: { categoryId: parts[1], purpose: retryPurpose } }
        : kind === 'topic' ? { pathname: '/quiz', params: { topicId: parts[1], purpose: retryPurpose } }
          : kind === 'section' ? { pathname: '/quiz', params: { topicId: parts[1], sectionId: parts[2], purpose: retryPurpose } } : '/');
    }
  };

  return <Page><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
    <Title sub={session.mode === 'mock' ? `${session.profile_name ?? 'Mock exam'} · ${session.duration_minutes ?? '—'} minutes · Blueprint ${session.blueprint_version ?? '—'}` : 'Review your answers and the underlying concepts.'}>{session.mode === 'mock' ? 'Mock exam results' : 'Practice results'}</Title>
    <Card>
      <Text style={{ fontSize: 46, fontWeight: '900', textAlign: 'center', color: colors.brand }}>{percent}%</Text>
      <Text style={{ textAlign: 'center', color: colors.muted, marginTop: 4 }}>Raw practice percentage — not the official scaled score</Text>
      <Text style={{ textAlign: 'center', fontSize: 15, fontWeight: '700', color: colors.ink, marginTop: 18 }}>{correct} correct · {incorrect} incorrect · {unanswered} unanswered · {total} total</Text>
    </Card>
    {groups.size > 1 ? <>
      <Text style={{ fontWeight: '800', fontSize: 17, color: colors.ink, marginVertical: 8 }}>Domain performance</Text>
      {[...groups.values()].map(group => <Card key={group.title}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: colors.ink, fontWeight: '700', flex: 1, marginRight: 8 }}>{group.title}</Text><Text style={{ color: colors.brand, fontWeight: '800' }}>{group.correct}/{group.total}</Text></View>
      </Card>)}
    </> : null}
    <Text style={{ fontWeight: '800', fontSize: 17, color: colors.ink, marginVertical: 8 }}>Question review</Text>
    {items.map((question, index) => <Card key={`${question.id}-${index}`}>
      <Text style={{ color: colors.muted, fontWeight: '700', fontSize: 12, marginBottom: 6 }}>Question {index + 1} · {question.topicTitle ?? 'Domain'} · {question.difficulty}</Text>
      <Text style={{ fontWeight: '800', fontSize: 16, lineHeight: 23, color: colors.ink }}>{question.prompt}</Text>
      <Text style={{ marginTop: 10, color: question.isCorrect ? colors.green : colors.red, fontWeight: '700' }}>Your answer: {formatAnswer(question, question.answer)}</Text>
      <Text style={{ marginTop: 7, color: colors.green, fontWeight: '700' }}>Correct answer: {formatAnswer(question, question.answer, true)}</Text>
      <Text style={{ marginTop: 8, color: colors.muted, lineHeight: 21 }}>Explanation: {question.explanation}</Text>
      {question.options.map(option => <View key={option.id} style={{ marginTop: 8 }}>
        <Text style={{ color: Array.isArray(question.correctAnswer) ? (question.correctAnswer.includes(option.id) ? colors.green : colors.ink) : (question.correctAnswer === option.id ? colors.green : colors.ink), fontWeight: '700' }}>{option.id}. {option.text}</Text>
        {question.optionRationales[option.id] ? <Text style={{ color: colors.muted, lineHeight: 19, marginTop: 2 }}>{question.optionRationales[option.id]}</Text> : null}
      </View>)}
      {question.sourceRefs.map(source => <Text key={source.id} accessibilityRole="link" onPress={() => { void Linking.openURL(source.url); }} style={{ color: colors.brand, marginTop: 10, fontWeight: '700' }}>{source.title} ↗</Text>)}
    </Card>)}
    <Button title="Retry this assessment" onPress={retry} />
    <Button title="Back to categories" onPress={() => router.replace('/')} />
  </ScrollView></Page>;
}
