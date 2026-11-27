import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../../components/ui';

interface CategoryRow { id: string; title: string; content_version: number; blueprint_json: string | null }
interface TopicRow { id: string; title: string; count: number; weight_percent: number; description: string; sort_order: number }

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
        db.getAllAsync<TopicRow>(`SELECT t.id,t.title,t.weight_percent,t.description,t.sort_order,COUNT(q.id) AS count
          FROM topics t LEFT JOIN questions q ON q.topic_id=t.id AND q.purpose='exam-practice'
          WHERE t.category_id=? GROUP BY t.id ORDER BY t.sort_order,t.title`, categoryId),
      ]);
      if (active) { setCategory(categoryRow ?? null); setTopics(topicRows); }
    })().catch(() => { if (active) { setCategory(null); setTopics([]); } });
    return () => { active = false; };
  }, [db, categoryId]);

  const blueprint = React.useMemo(() => {
    if (!category?.blueprint_json) return null;
    try { return JSON.parse(category.blueprint_json) as { guideVersion: string; examItems: number; scoredItems: number; unscoredItems: number; durationMinutes: number; effectiveFrom: string; mockExamNote: string; difficultyScaleNote?: string }; }
    catch { return null; }
  }, [category?.blueprint_json]);

  return <Page><ScrollView showsVerticalScrollIndicator={false}>
    <Title sub={blueprint ? `Exam blueprint ${blueprint.guideVersion} · Effective ${blueprint.effectiveFrom}` : 'Choose a topic and practise its questions.'}>{category?.title ?? 'Topics'}</Title>
    {blueprint ? <Card>
      <Text style={{ color: colors.ink, fontWeight: '800', fontSize: 17 }}>Timed mock exam</Text>
      <Text style={{ color: colors.muted, lineHeight: 21, marginTop: 6 }}>{blueprint.examItems} items ({blueprint.scoredItems} scored + {blueprint.unscoredItems} unscored in the official exam) · {blueprint.durationMinutes} minutes</Text>
      <Text style={{ color: colors.muted, lineHeight: 20, fontSize: 12, marginTop: 5 }}>{blueprint.mockExamNote}</Text>
      {blueprint.difficultyScaleNote ? <Text style={{ color: colors.muted, lineHeight: 18, fontSize: 11, marginTop: 5 }}>{blueprint.difficultyScaleNote}</Text> : null}
      <Button title={`Start ${blueprint.examItems}-item mock exam`} onPress={() => router.push({ pathname: '/quiz', params: { categoryId, mode: 'mock' } })} />
    </Card> : null}
    <Button title="Practice all exam questions" onPress={() => router.push({ pathname: '/quiz', params: { categoryId, purpose: 'exam-practice' } })} />
    <View style={{ height: 16 }} />
    {topics.map(topic => <Card key={topic.id} onPress={() => router.push({ pathname: '/topic/[topicId]', params: { topicId: topic.id } })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: colors.ink }}>{topic.sort_order}. {topic.title}</Text>
          <Text style={{ color: colors.muted, marginTop: 5, lineHeight: 19 }}>{topic.description}</Text>
          <Text style={{ color: colors.brand, fontWeight: '700', marginTop: 8 }}>{topic.weight_percent ? `${topic.weight_percent}% blueprint weight · ` : ''}{topic.count} exam questions</Text>
        </View>
        <Text style={{ fontSize: 22, color: colors.brand }}>›</Text>
      </View>
    </Card>)}
  </ScrollView></Page>;
}
