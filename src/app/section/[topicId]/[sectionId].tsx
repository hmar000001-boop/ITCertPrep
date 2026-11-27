import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../../../components/ui';
import type { SourceReference } from '../../../types/content';

type Lesson = { overview: string; keyPoints: string[]; example: string };
interface ObjectiveRow {
  id: string;
  topic_id: string;
  topic_title: string;
  topic_weight: number;
  title: string;
  description: string;
  lesson_json: string | null;
  source_refs_json: string;
  learn_count: number;
  exam_count: number;
  mock_count: number;
  legacy_count: number;
}

export default function SectionLessonScreen() {
  const { topicId, sectionId } = useLocalSearchParams<{ topicId: string; sectionId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [objective, setObjective] = React.useState<ObjectiveRow | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    (async () => {
      const row = await db.getFirstAsync<ObjectiveRow>(
        `SELECT s.id,s.topic_id,t.title AS topic_title,t.weight_percent AS topic_weight,
          s.title,s.description,s.lesson_json,s.source_refs_json,
          SUM(CASE WHEN q.purpose='knowledge-check' THEN 1 ELSE 0 END) AS learn_count,
          SUM(CASE WHEN q.purpose='exam-practice' THEN 1 ELSE 0 END) AS exam_count,
          SUM(CASE WHEN q.purpose='exam-practice' AND q.mock_eligible=1 THEN 1 ELSE 0 END) AS mock_count,
          SUM(CASE WHEN q.review_status='legacy-provisional' THEN 1 ELSE 0 END) AS legacy_count
         FROM sections s
         JOIN topics t ON t.id=s.topic_id
         LEFT JOIN questions q ON q.topic_id=s.topic_id AND q.section_id=s.id
         WHERE s.topic_id=? AND s.id=?
         GROUP BY s.topic_id,s.id`,
        topicId, sectionId,
      );
      if (active) { setObjective(row ?? null); setLoading(false); }
    })().catch(() => { if (active) { setObjective(null); setLoading(false); } });
    return () => { active = false; };
  }, [db, topicId, sectionId]);

  const lesson = React.useMemo<Lesson | null>(() => {
    if (!objective?.lesson_json) return null;
    try {
      const parsed = JSON.parse(objective.lesson_json) as Lesson;
      return parsed && typeof parsed.overview === 'string' && Array.isArray(parsed.keyPoints) && typeof parsed.example === 'string' ? parsed : null;
    } catch { return null; }
  }, [objective?.lesson_json]);
  const sources = React.useMemo<SourceReference[]>(() => {
    if (!objective?.source_refs_json) return [];
    try {
      const parsed = JSON.parse(objective.source_refs_json) as SourceReference[];
      return Array.isArray(parsed) ? parsed.filter(item => item && typeof item.title === 'string' && typeof item.url === 'string') : [];
    } catch { return []; }
  }, [objective?.source_refs_json]);

  if (loading) return <Page><Text style={{ color: colors.muted }}>Loading lesson…</Text></Page>;
  if (!objective) return <Page><Title>Lesson unavailable</Title><Text style={{ color: colors.muted, lineHeight: 22 }}>This skill objective could not be found in the selected collection.</Text><Button title="Back to objectives" onPress={() => router.back()} /></Page>;

  return <Page><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
    <Title sub={`${objective.topic_title} · ${objective.topic_weight || '—'}% domain weight`}>{objective.title}</Title>
    {objective.description ? <Text style={{ color: colors.muted, lineHeight: 22, marginBottom: 12 }}>{objective.description}</Text> : null}
    {lesson ? <>
      <Card>
        <Text style={{ color: colors.ink, fontSize: 17, fontWeight: '800', marginBottom: 8 }}>Understand the concept</Text>
        <Text style={{ color: colors.ink, lineHeight: 23 }}>{lesson.overview}</Text>
      </Card>
      <Card>
        <Text style={{ color: colors.ink, fontSize: 17, fontWeight: '800', marginBottom: 8 }}>Key points</Text>
        {lesson.keyPoints.map((point, index) => <View key={`${index}-${point.slice(0, 18)}`} style={{ flexDirection: 'row', marginTop: index ? 10 : 0 }}>
          <Text style={{ color: colors.brand, fontWeight: '900', marginRight: 9 }}>{index + 1}.</Text>
          <Text style={{ color: colors.ink, lineHeight: 22, flex: 1 }}>{point}</Text>
        </View>)}
      </Card>
      <Card>
        <Text style={{ color: colors.ink, fontSize: 17, fontWeight: '800', marginBottom: 8 }}>Worked example</Text>
        <Text style={{ color: colors.ink, lineHeight: 23 }}>{lesson.example}</Text>
      </Card>
    </> : <Card><Text style={{ color: colors.muted, lineHeight: 21 }}>No lesson text is available for this objective yet. Use the linked official references and knowledge checks to study it.</Text></Card>}
    {sources.length ? <Card>
      <Text style={{ color: colors.ink, fontWeight: '800', fontSize: 17, marginBottom: 8 }}>Official references</Text>
      {sources.map(source => <View key={source.id} style={{ marginTop: 8 }}>
        <Text accessibilityRole="link" onPress={() => { void Linking.openURL(source.url); }} style={{ color: colors.brand, fontWeight: '800' }}>{source.title} ↗</Text>
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 3 }}>{source.scope}{source.version ? ` · ${source.version}` : ''}</Text>
      </View>)}
    </Card> : null}
    <Card>
      <Text style={{ color: colors.ink, fontWeight: '800' }}>Practice this objective</Text>
      <Text style={{ color: colors.muted, lineHeight: 20, marginTop: 5 }}>{objective.learn_count} knowledge checks · {objective.exam_count} exam-practice questions · {objective.mock_count} approved for mock exams</Text>
      {objective.legacy_count > 0 ? <Text style={{ color: colors.red, fontSize: 12, lineHeight: 18, marginTop: 7 }}>{objective.legacy_count} legacy question(s) are provisional and are not included in mock exams.</Text> : null}
      <Button title={`Start knowledge check (${objective.learn_count})`} disabled={objective.learn_count < 1} onPress={() => router.push({ pathname: '/quiz', params: { topicId, sectionId, purpose: 'knowledge-check' } })} />
      <Button title={`Practise exam questions (${objective.exam_count})`} disabled={objective.exam_count < 1} onPress={() => router.push({ pathname: '/quiz', params: { topicId, sectionId, purpose: 'exam-practice' } })} />
    </Card>
    <Button title="Back to domain" onPress={() => router.back()} />
  </ScrollView></Page>;
}
