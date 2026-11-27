import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../components/ui';
import { recordAnswer, createQuizSession, toggleBookmark } from '../db/content';
import type { DbQuestion, Answer as AnswerValue, ContentOption, SourceReference } from '../types/content';
import { isCorrect, selectMockQuestions, type DomainWeight } from '../features/quiz/quizService';

type QuizQuestion = DbQuestion & { bookmarked?: number };
type JsonRow = {
  id: string; categoryId: string; topicId: string; topicTitle: string; sectionId: string;
  type: DbQuestion['type']; prompt: string; options_json: string; correct_answer_json: string;
  explanation: string; difficulty: DbQuestion['difficulty']; purpose: DbQuestion['purpose'];
  select_count: number; option_rationales_json: string; source_refs_json: string; bookmarked: number; mock_exposure_count: number; mock_eligible: number; review_status: string;
};

function parseQuestion(row: JsonRow): QuizQuestion {
  return {
    id: row.id, categoryId: row.categoryId, topicId: row.topicId, topicTitle: row.topicTitle,
    sectionId: row.sectionId, type: row.type, prompt: row.prompt,
    options: JSON.parse(row.options_json) as ContentOption[],
    correctAnswer: JSON.parse(row.correct_answer_json) as AnswerValue,
    explanation: row.explanation, difficulty: row.difficulty, purpose: row.purpose ?? 'exam-practice',
    selectCount: row.select_count ?? (row.type === 'multiple-response' ? (JSON.parse(row.correct_answer_json) as string[]).length : 1),
    optionRationales: JSON.parse(row.option_rationales_json || '{}') as Record<string, string>,
    sourceRefs: JSON.parse(row.source_refs_json || '[]') as SourceReference[],
    mockEligible: Boolean(row.mock_eligible),
    reviewStatus: row.review_status ?? 'not-reviewed',
    bookmarked: row.bookmarked,
  };
}

export default function QuizScreen() {
  const params = useLocalSearchParams<{ categoryId?: string; topicId?: string; sectionId?: string; purpose?: string; mode?: string; profileId?: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const isMock = params.mode === 'mock';
  const purpose = params.purpose === 'knowledge-check' ? 'knowledge-check' : 'exam-practice';
  const requestKey = [params.categoryId ?? '', params.topicId ?? '', params.sectionId ?? '', params.profileId ?? '', isMock ? 'mock' : purpose].join('|');
  const [loadedRequestKey, setLoadedRequestKey] = React.useState<string | null>(null);
  const loading = loadedRequestKey !== requestKey;
  const [questions, setQuestions] = React.useState<QuizQuestion[]>([]);
  const [index, setIndex] = React.useState(0);
  const [answer, setAnswer] = React.useState<AnswerValue | undefined>();
  const [selectedMulti, setSelectedMulti] = React.useState<string[]>([]);
  const [answers, setAnswers] = React.useState<Record<string, AnswerValue>>({});
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [bookmarkOverride, setBookmarkOverride] = React.useState<boolean | undefined>();
  const [timeRemaining, setTimeRemaining] = React.useState(0);
  const [deadlineAt, setDeadlineAt] = React.useState<number | null>(null);
  const [blueprintVersion, setBlueprintVersion] = React.useState<string | undefined>();
  const [profileName, setProfileName] = React.useState('Mock exam');
  const [durationMinutes, setDurationMinutes] = React.useState<number | undefined>();
  const [startedAt, setStartedAt] = React.useState<string | undefined>();
  const [finished, setFinished] = React.useState(false);
  const savedRef = React.useRef(false);

  const formatTime = (seconds: number) => `${Math.floor(seconds / 3600).toString().padStart(2, '0')}:${Math.floor((seconds % 3600) / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

  const finishMock = React.useCallback(async () => {
    if (!isMock || savedRef.current || !questions.length) return;
    savedRef.current = true;
    const sessionId = `mock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const sessionQuestions = questions.map(question => {
      const selected = answers[question.id] ?? null;
      return { question, answer: selected, correct: isCorrect(question, selected) };
    });
    try {
      await createQuizSession(db, {
        id: sessionId, origin: `mock:${params.categoryId ?? ''}:${params.profileId ?? ''}`, mode: 'mock',
        blueprintVersion, profileId: params.profileId, profileName, durationMinutes, startedAt, questions: sessionQuestions,
      });
      setFinished(true);
      router.replace({ pathname: '/results', params: { sessionId } });
    } catch (error) {
      savedRef.current = false;
      setLoadError(error instanceof Error ? error.message : 'Unable to save mock exam results.');
    }
  }, [answers, blueprintVersion, db, durationMinutes, isMock, params.categoryId, params.profileId, profileName, questions, router, startedAt]);

  React.useEffect(() => {
    let active = true;
    savedRef.current = false;
    (async () => {
      let mockConfiguration: { blueprintVersion?: string; profileName: string; durationMinutes: number; startedAt: string; deadlineAt: number } | null = null;
      const rows = await db.getAllAsync<JsonRow>(`SELECT q.id,q.category_id AS categoryId,q.topic_id AS topicId,t.title AS topicTitle,
        q.section_id AS sectionId,q.type,q.prompt,q.options_json,q.correct_answer_json,q.explanation,q.difficulty,
        q.purpose,q.select_count,q.option_rationales_json,q.source_refs_json,q.mock_eligible,q.review_status,COALESCE(p.bookmarked,0) AS bookmarked,
        COALESCE((SELECT COUNT(*) FROM quiz_session_answers sa JOIN quiz_sessions qs ON qs.id=sa.session_id WHERE sa.question_id=q.id AND qs.mode='mock'),0) AS mock_exposure_count
        FROM questions q LEFT JOIN topics t ON t.id=q.topic_id LEFT JOIN question_progress p ON p.question_id=q.id
        WHERE ${params.categoryId ? 'q.category_id=? AND ' : ''}q.purpose=? ${isMock ? 'AND q.mock_eligible=1 ' : ''}
        ${params.topicId ? 'AND q.topic_id=? ' : ''}${params.sectionId ? 'AND q.section_id=? ' : ''}`,
        ...[...(params.categoryId ? [params.categoryId] : []), isMock ? 'exam-practice' : purpose, ...(params.topicId ? [params.topicId] : []), ...(params.sectionId ? [params.sectionId] : [])],
      );
      let prepared = rows.map(parseQuestion);
      if (isMock) {
        if (!params.categoryId || !params.profileId) throw new Error('Choose a mock-exam profile from the category Mock Exams screen.');
        const [category, profile] = await Promise.all([
          db.getFirstAsync<{ blueprint_json: string | null; blueprint_version: string | null; title: string }>(
            'SELECT blueprint_json,blueprint_version,title FROM categories WHERE id=?', params.categoryId,
          ),
          db.getFirstAsync<{ id: string; name: string; question_count: number; duration_minutes: number; selection_strategy: 'domain-weighted' | 'balanced'; blueprint_version: string | null }>(
            'SELECT id,name,question_count,duration_minutes,selection_strategy,blueprint_version FROM mock_exam_profiles WHERE id=? AND category_id=?', params.profileId, params.categoryId,
          ),
        ]);
        if (!profile) throw new Error('This mock-exam profile no longer exists. Return to Mock Exams and choose another profile.');
        const topicRows = await db.getAllAsync<{ id: string; weight_percent: number }>('SELECT id,weight_percent FROM topics WHERE category_id=? ORDER BY sort_order', params.categoryId);
        const weights: DomainWeight[] = topicRows.filter(topic => topic.weight_percent > 0).map(topic => ({ id: topic.id, weightPercent: topic.weight_percent }));
        const exposures = new Map(rows.map(row => [row.id, row.mock_exposure_count ?? 0]));
        prepared = selectMockQuestions(prepared, weights, profile.question_count, profile.selection_strategy, Math.random, exposures);
        const start = new Date();
        mockConfiguration = {
          blueprintVersion: profile.blueprint_version ?? category?.blueprint_version ?? undefined,
          profileName: profile.name,
          durationMinutes: profile.duration_minutes,
          startedAt: start.toISOString(),
          deadlineAt: start.getTime() + profile.duration_minutes * 60 * 1000,
        };
      } else {
        prepared = prepared.sort(() => Math.random() - 0.5);
      }
      if (active) {
        setLoadError(null);
        setQuestions(prepared);
        setAnswers({});
        setIndex(0);
        setAnswer(undefined);
        setSelectedMulti([]);
        setFinished(false);
        setBlueprintVersion(mockConfiguration?.blueprintVersion);
        setProfileName(mockConfiguration?.profileName ?? 'Mock exam');
        setDurationMinutes(mockConfiguration?.durationMinutes);
        setStartedAt(mockConfiguration?.startedAt);
        setDeadlineAt(mockConfiguration?.deadlineAt ?? null);
        setTimeRemaining(mockConfiguration ? mockConfiguration.durationMinutes * 60 : 0);
        setBookmarkOverride(undefined);
        setLoadedRequestKey(requestKey);
      }
    })().catch(error => {
      if (active) {
        setLoadError(error instanceof Error ? error.message : 'Unable to load questions.');
        setLoadedRequestKey(requestKey);
      }
    });
    return () => { active = false; };
  }, [db, params.categoryId, params.topicId, params.sectionId, params.profileId, isMock, purpose, requestKey]);

  React.useEffect(() => {
    if (!isMock || loading || finished || loadError || !questions.length || deadlineAt === null) return undefined;
    // The interval callback runs asynchronously. It recomputes from the absolute
    // deadline so background suspension never adds time back to the exam.
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
      setTimeRemaining(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        void finishMock();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [deadlineAt, finishMock, finished, isMock, loadError, loading, questions.length]);

  const q = questions[index];
  const bookmarked = bookmarkOverride ?? Boolean(q?.bookmarked);
  const currentMockAnswer = q ? answers[q.id] : undefined;

  async function finalizePracticeAnswer(value: AnswerValue) {
    if (answer !== undefined || !q) return;
    setAnswer(value);
    setAnswers(previous => ({ ...previous, [q.id]: value }));
    await recordAnswer(db, q.id, isCorrect(q, value));
  }

  function choose(value: AnswerValue) {
    if (!q) return;
    if (q.type === 'multiple-response') {
      if (typeof value === 'string') toggleMultipleOption(value);
      return;
    }
    if (isMock) {
      setAnswers(previous => ({ ...previous, [q.id]: value }));
      return;
    }
    void finalizePracticeAnswer(value);
  }

  function toggleMultipleOption(optionId: string) {
    if (!q || q.type !== 'multiple-response' || (!isMock && answer !== undefined)) return;
    const currentSelection = isMock && Array.isArray(answers[q.id]) ? answers[q.id] as string[] : selectedMulti;
    const next = currentSelection.includes(optionId)
      ? currentSelection.filter(id => id !== optionId)
      : currentSelection.length >= q.selectCount ? currentSelection : [...currentSelection, optionId];
    setSelectedMulti(next);
    if (isMock) setAnswers(current => {
      const updated = { ...current };
      if (next.length) updated[q.id] = next;
      else delete updated[q.id];
      return updated;
    });
  }

  async function submitMultipleResponse() {
    if (!q || q.type !== 'multiple-response' || answer !== undefined || selectedMulti.length !== q.selectCount) return;
    await finalizePracticeAnswer([...selectedMulti]);
  }

  async function toggleCurrentBookmark() {
    if (!q) return;
    await toggleBookmark(db, q.id);
    setBookmarkOverride(!bookmarked);
  }

  async function finishPractice() {
    if (!questions.length) return;
    const sessionId = `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const sessionQuestions = questions.map(question => {
      const selected = answers[question.id] ?? null;
      return { question, answer: selected, correct: isCorrect(question, selected) };
    });
    const originPurpose = purpose;
    const origin = params.topicId && params.sectionId ? `section:${params.topicId}:${params.sectionId}:${originPurpose}`
      : params.categoryId ? `category:${params.categoryId}:${originPurpose}` : params.topicId ? `topic:${params.topicId}:${originPurpose}` : `all:${originPurpose}`;
    await createQuizSession(db, { id: sessionId, origin, mode: 'practice', questions: sessionQuestions });
    router.replace({ pathname: '/results', params: { sessionId } });
  }

  async function next() {
    if (isMock) {
      if (index === questions.length - 1) { await finishMock(); return; }
      setIndex(current => current + 1);
      setSelectedMulti([]);
      setBookmarkOverride(undefined);
      return;
    }
    if (answer === undefined) return;
    if (index === questions.length - 1) { await finishPractice(); return; }
    setIndex(current => current + 1);
    setAnswer(undefined);
    setSelectedMulti([]);
    setBookmarkOverride(undefined);
  }

  function previous() {
    if (!isMock || index <= 0) return;
    setIndex(current => current - 1);
    setSelectedMulti([]);
    setBookmarkOverride(undefined);
  }

  if (loading) return <Page><Text style={{ color: colors.muted }}>Loading questions…</Text></Page>;
  if (loadError) return <Page><Title>Unable to start</Title><Text style={{ color: colors.red, lineHeight: 22 }}>{loadError}</Text><Button title="Back to categories" onPress={() => router.replace('/')} /></Page>;
  if (!q) return <Page><Title>No questions available</Title><Text style={{ color: colors.muted }}>This learning area has no questions for the selected practice mode.</Text><Button title="Back to topics" onPress={() => router.back()} /></Page>;

  const correct = answer !== undefined && isCorrect(q, answer);
  const multipleAnswered = q.type === 'multiple-response' && answer === undefined && selectedMulti.length === q.selectCount;
  const progressValue = Math.round(((index + 1) / questions.length) * 100);

  function optionState(optionId: string): 'correct' | 'wrong' | undefined {
    if (isMock || answer === undefined) return undefined;
    if (q.type === 'multiple-response' && Array.isArray(q.correctAnswer) && Array.isArray(answer)) {
      return q.correctAnswer.includes(optionId) ? 'correct' : answer.includes(optionId) ? 'wrong' : undefined;
    }
    if (q.type === 'single-choice') return optionId === q.correctAnswer ? 'correct' : answer === optionId ? 'wrong' : undefined;
    return undefined;
  }

  const selectedSingle = isMock ? currentMockAnswer : answer;
  const selectedMany = isMock && Array.isArray(currentMockAnswer) ? currentMockAnswer : selectedMulti;
  const modeTitle = isMock ? profileName : purpose === 'knowledge-check' ? 'Lesson knowledge check' : 'Exam practice';

  return <Page><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
    <Title sub={`${isMock ? `${blueprintVersion ? `Blueprint ${blueprintVersion} · ` : ''}${durationMinutes ?? ''} min · ` : ''}Question ${index + 1} of ${questions.length} · ${q.difficulty}`}>{modeTitle}</Title>
    {isMock ? <Card>
      <Text style={{ color: timeRemaining < 300 ? colors.red : colors.brand, fontSize: 23, fontWeight: '900', textAlign: 'center' }}>{formatTime(timeRemaining)}</Text>
      <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 4 }}>{durationMinutes} minutes · {Object.keys(answers).length} answered of {questions.length}</Text>
    </Card> : null}
    <View style={{ height: 6, backgroundColor: '#E2E8F0', borderRadius: 9, marginBottom: 16 }}>
      <View style={{ height: 6, width: `${progressValue}%`, backgroundColor: colors.brand, borderRadius: 9 }} />
    </View>
    {q.topicTitle ? <Text style={{ color: colors.muted, marginBottom: 8, fontWeight: '700' }}>{q.topicTitle}</Text> : null}
    {q.reviewStatus === 'legacy-provisional' ? <Card><Text style={{ color: colors.red, fontWeight: '800' }}>Supplementary legacy question — not yet individually verified</Text><Text style={{ color: colors.muted, lineHeight: 19, marginTop: 5 }}>This item is retained from the original question bank. It is available for practice, but has not been individually validated against the December 7, 2026 blueprint and is excluded from mock exams.</Text></Card> : null}
    <Card><Text style={{ fontSize: 19, fontWeight: '700', lineHeight: 28, color: colors.ink }}>{q.prompt}</Text></Card>
    <Card onPress={() => { void toggleCurrentBookmark(); }}><Text style={{ color: bookmarked ? colors.brand : colors.muted, fontWeight: '700' }}>{bookmarked ? '★ Bookmarked' : '☆ Bookmark this question'}</Text></Card>

    {q.type === 'multiple-response' ? <>
      <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 20, marginBottom: 8 }}>
        Select exactly {q.selectCount} {q.selectCount === 1 ? 'response' : 'responses'}. {isMock ? `Your selection: ${selectedMany.length}/${q.selectCount}` : `Selected: ${selectedMulti.length}/${q.selectCount}`}
      </Text>
      {q.options.map(option => <AnswerOption
        key={option.id} label={option.id} text={option.text}
        selected={selectedMany.includes(option.id)}
        disabled={isMock ? false : answer !== undefined || (selectedMulti.length >= q.selectCount && !selectedMulti.includes(option.id))}
        onPress={() => choose(option.id)} state={optionState(option.id)} multiple
      />)}
      {!isMock && answer === undefined ? <Button title="Check answer" disabled={!multipleAnswered} onPress={() => { void submitMultipleResponse(); }} /> : null}
    </> : q.type === 'true-false' ? (
      (['True', 'False'] as const).map(label => {
        const value = label === 'True';
        return <AnswerOption key={label} text={label} selected={selectedSingle === value} disabled={!isMock && answer !== undefined} onPress={() => choose(value)} state={isMock ? undefined : selectedSingle === value ? (correct ? 'correct' : 'wrong') : answer !== undefined && value === q.correctAnswer ? 'correct' : undefined} />;
      })
    ) : (
      q.options.map(option => <AnswerOption key={option.id} label={option.id} text={option.text} selected={selectedSingle === option.id} disabled={!isMock && answer !== undefined} onPress={() => choose(option.id)} state={optionState(option.id)} />)
    )}

    {!isMock && answer !== undefined ? <Card>
      <Text style={{ fontWeight: '800', fontSize: 16, color: correct ? colors.green : colors.red, marginBottom: 8 }}>{correct ? 'Correct' : 'Review this answer'}</Text>
      <Text style={{ fontSize: 15, lineHeight: 23, color: colors.ink }}>{q.explanation}</Text>
      {q.options.map(option => <View key={option.id} style={{ marginTop: 10 }}>
        <Text style={{ fontWeight: '700', color: optionState(option.id) === 'correct' ? colors.green : colors.ink }}>{option.id}. {option.text}</Text>
        {q.optionRationales[option.id] ? <Text style={{ color: colors.muted, lineHeight: 19, marginTop: 3 }}>{q.optionRationales[option.id]}</Text> : null}
      </View>)}
      {q.sourceRefs.map(source => <Text key={source.id} accessibilityRole="link" onPress={() => { void Linking.openURL(source.url); }} style={{ color: colors.brand, marginTop: 10, fontWeight: '700' }}>{source.title} ↗</Text>)}
    </Card> : null}

    {isMock ? <>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {index > 0 ? <View style={{ flex: 1 }}><Button title="Previous" onPress={previous} /></View> : <View style={{ flex: 1 }} />}
        <View style={{ flex: 1 }}><Button title={index === questions.length - 1 ? 'Submit exam' : 'Next question'} onPress={() => { void next(); }} /></View>
      </View>
      <Button title="Finish mock exam now" onPress={() => { void finishMock(); }} />
    </> : answer !== undefined ? <Button title={index === questions.length - 1 ? 'See results' : 'Next question'} onPress={() => { void next(); }} /> : null}
  </ScrollView></Page>;
}

function AnswerOption({ text, label, selected, disabled, onPress, state, multiple }: { text: string; label?: string; selected: boolean; disabled: boolean; onPress: () => void; state?: 'correct' | 'wrong'; multiple?: boolean }) {
  const border = state === 'correct' ? colors.green : state === 'wrong' ? colors.red : selected ? colors.brand : colors.line;
  return <Card onPress={disabled ? undefined : onPress}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: 23, height: 23, borderRadius: multiple ? 6 : 12, borderWidth: 2, borderColor: border, backgroundColor: state === 'correct' ? colors.green : state === 'wrong' ? colors.red : selected ? colors.soft : 'transparent', marginRight: 12, alignItems: 'center', justifyContent: 'center' }}>
        {selected && state === undefined ? <Text style={{ color: colors.brand, fontSize: 14, fontWeight: '900' }}>✓</Text> : null}
        {state === 'correct' ? <Text style={{ color: 'white', fontSize: 14, fontWeight: '900' }}>✓</Text> : null}
        {state === 'wrong' ? <Text style={{ color: 'white', fontSize: 14, fontWeight: '900' }}>×</Text> : null}
      </View>
      {label ? <Text style={{ width: 22, fontSize: 15, fontWeight: '800', color: colors.muted }}>{label}.</Text> : null}
      <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, color: colors.ink }}>{text}</Text>
    </View>
  </Card>;
}
