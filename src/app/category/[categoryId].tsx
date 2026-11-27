import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../../components/ui';

interface CategoryRow { id: string; title: string; content_version: number; blueprint_json: string | null; mock_exam_defaults_json: string | null }
interface TopicRow { id: string; title: string; count: number; mock_count: number; legacy_count: number; weight_percent: number; description: string; sort_order: number }

export default function CategoryScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [category, setCategory] = React.useState<CategoryRow | null>(null);
  const [topics, setTopics] = React.useState<TopicRow[]>([]);
  React.useEffect(() => {
    let active = true;
    (async () => {
      const [categoryRow, topicRows] = await Promise.all([
        db.getFirstAsync<CategoryRow>('SELECT * FROM categories WHERE id=?', categoryId),
        db.getAllAsync<TopicRow>(`SELECT t.id,t.title,t.weight_percent,t.description,t.sort_order,
          SUM(CASE WHEN q.purpose='exam-practice' THEN 1 ELSE 0 END) AS count,
          SUM(CASE WHEN q.purpose='exam-practice' AND q.mock_eligible=1 THEN 1 ELSE 0 END) AS mock_count,
          SUM(CASE WHEN q.review_status='legacy-provisional' THEN 1 ELSE 0 END) AS legacy_count
          FROM topics t LEFT JOIN questions q ON q.topic_id=t.id
          WHERE t.category_id=? GROUP BY t.id ORDER BY t.sort_order,t.title`, categoryId),
      ]);
      if (active) { setCategory(categoryRow ?? null); setTopics(topicRows); }
    })().catch(() => { if (active) { setCategory(null); setTopics([]); } });
    return () => { active = false; };
  }, [db, categoryId]);

  const blueprintJson = category?.blueprint_json;
  let blueprint: { guideVersion: string; examItems: number; scoredItems: number; unscoredItems: number; durationMinutes: number; effectiveFrom: string; mockExamNote: string; difficultyScaleNote?: string } | null = null;
  if (blueprintJson) {
    try { blueprint = JSON.parse(blueprintJson) as typeof blueprint; }
    catch { blueprint = null; }
  }

  return <Page><ScrollView showsVerticalScrollIndicator={false}>
    <Title sub={blueprint ? `Exam blueprint ${blueprint.guideVersion} · Effective ${blueprint.effectiveFrom}` : 'Choose a topic and practise its questions.'}>{category?.title ?? 'Topics'}</Title>
    {topics.reduce((sum, topic) => sum + Number(topic.mock_count ?? 0), 0) > 0 ? <Card>
      <Text style={{ color: colors.ink, fontWeight: '800', fontSize: 17 }}>Mock Exams</Text>
      <Text style={{ color: colors.muted, lineHeight: 21, marginTop: 6 }}>Create and manage timed assessments for this collection. Question count, duration and selection strategy are configured per profile.</Text>
      <Text style={{ color: colors.brand, fontWeight: '700', marginTop: 8 }}>{topics.reduce((sum, topic) => sum + Number(topic.mock_count ?? 0), 0)} mock-eligible questions available</Text>
      <Button title="View mock exams" onPress={() => router.push({ pathname: '/category/[categoryId]/mock-exams', params: { categoryId } })} />
      <Button title="Configure exam settings" onPress={() => router.push({ pathname: '/category/[categoryId]/exam-settings', params: { categoryId } })} />
      {blueprint ? <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 8 }}>Default profile: {blueprint.examItems} questions · {blueprint.durationMinutes} minutes · Blueprint {blueprint.guideVersion}</Text> : null}
    </Card> : null}
    {topics.reduce((sum, topic) => sum + Number(topic.legacy_count ?? 0), 0) > 0 ? <Card>
      <Text style={{ color: colors.red, fontWeight: '800' }}>Legacy questions are marked provisional</Text>
      <Text style={{ color: colors.muted, lineHeight: 20, marginTop: 5 }}>{topics.reduce((sum, topic) => sum + Number(topic.legacy_count ?? 0), 0)} retained questions from the original bank remain available for supplementary practice. They have not all been individually validated against the December 7, 2026 objectives and are excluded from timed mock exams until reviewed.</Text>
    </Card> : null}
    <Button title="Practice all exam questions" onPress={() => router.push({ pathname: '/quiz', params: { categoryId, purpose: 'exam-practice' } })} />
    <View style={{ height: 16 }} />
    {topics.map(topic => <Card key={topic.id} onPress={() => router.push({ pathname: '/topic/[topicId]', params: { topicId: topic.id } })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: colors.ink }}>{topic.sort_order}. {topic.title}</Text>
          <Text style={{ color: colors.muted, marginTop: 5, lineHeight: 19 }}>{topic.description}</Text>
          <Text style={{ color: colors.brand, fontWeight: '700', marginTop: 8 }}>{topic.weight_percent ? `${topic.weight_percent}% blueprint weight · ` : ''}{topic.count} exam-practice · {topic.mock_count} mock eligible · {topic.legacy_count} provisional</Text>
        </View>
        <Text style={{ fontSize: 22, color: colors.brand }}>›</Text>
      </View>
    </Card>)}
  </ScrollView></Page>;
}
