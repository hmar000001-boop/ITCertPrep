import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../../components/ui';

interface TopicRow { id: string; title: string; description: string; weight_percent: number }
interface SectionRow { id: string; title: string; description: string; sort_order: number; exam_count: number; learn_count: number; mock_count: number; legacy_count: number }

export default function TopicScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [topic, setTopic] = React.useState<TopicRow | null>(null);
  const [sections, setSections] = React.useState<SectionRow[]>([]);
  React.useEffect(() => {
    let active = true;
    (async () => {
      const [topicRow, sectionRows] = await Promise.all([
        db.getFirstAsync<TopicRow>('SELECT id,title,description,weight_percent FROM topics WHERE id=?', topicId),
        db.getAllAsync<SectionRow>(`SELECT s.id,s.title,s.description,s.sort_order,
          SUM(CASE WHEN q.purpose='exam-practice' THEN 1 ELSE 0 END) AS exam_count,
          SUM(CASE WHEN q.purpose='knowledge-check' THEN 1 ELSE 0 END) AS learn_count,
          SUM(CASE WHEN q.purpose='exam-practice' AND q.mock_eligible=1 THEN 1 ELSE 0 END) AS mock_count,
          SUM(CASE WHEN q.review_status='legacy-provisional' THEN 1 ELSE 0 END) AS legacy_count
          FROM sections s LEFT JOIN questions q ON q.topic_id=s.topic_id AND q.section_id=s.id
          WHERE s.topic_id=? GROUP BY s.id ORDER BY s.sort_order,s.title`, topicId),
      ]);
      if (active) { setTopic(topicRow ?? null); setSections(sectionRows); }
    })().catch(() => { if (active) { setTopic(null); setSections([]); } });
    return () => { active = false; };
  }, [db, topicId]);

  return <Page><ScrollView showsVerticalScrollIndicator={false}>
    <Title sub={topic ? `${topic.weight_percent || '—'}% of the exam blueprint · Skill objectives in official order` : 'Skill objectives'}>{topic?.title ?? 'Domain'}</Title>
    {topic?.description ? <Text style={{ color: colors.muted, lineHeight: 22, marginBottom: 14 }}>{topic.description}</Text> : null}
    <Button title="Practice all domain questions" onPress={() => router.push({ pathname: '/quiz', params: { topicId, purpose: 'exam-practice' } })} />
    <View style={{ height: 12 }} />
    {sections.map(section => <Card key={section.id} onPress={() => router.push({ pathname: '/section/[topicId]/[sectionId]', params: { topicId, sectionId: section.id } })}>
      <Text style={{ fontSize: 16, fontWeight: '800', color: colors.ink }}>{section.sort_order}. {section.title}</Text>
      <Text style={{ color: colors.muted, marginTop: 5, lineHeight: 20 }}>{section.description}</Text>
      <Text style={{ color: colors.brand, fontWeight: '700', marginTop: 8 }}>{section.learn_count} knowledge checks · {section.exam_count} exam-practice · {section.mock_count} mock-eligible · {section.legacy_count} provisional</Text>
      <Text style={{ color: colors.brand, marginTop: 6 }}>Open lesson and practice ›</Text>
    </Card>)}
  </ScrollView></Page>;
}
