import React from 'react';
import { Linking, ScrollView, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../../../components/ui';
import type { Lesson, SourceReference } from '../../../types/content';

interface SectionRecord {
  id: string;
  title: string;
  description: string;
  lesson_json: string | null;
  source_refs_json: string;
  topic_title: string;
}

export default function SectionScreen() {
  const { topicId, sectionId } = useLocalSearchParams<{ topicId: string; sectionId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [section, setSection] = React.useState<SectionRecord | null>(null);
  const [lesson, setLesson] = React.useState<Lesson | null>(null);
  const [sources, setSources] = React.useState<SourceReference[]>([]);
  React.useEffect(() => {
    let active = true;
    db.getFirstAsync<SectionRecord>(`SELECT s.id,s.title,s.description,s.lesson_json,s.source_refs_json,t.title AS topic_title
      FROM sections s JOIN topics t ON t.id=s.topic_id WHERE s.topic_id=? AND s.id=?`, topicId, sectionId)
      .then(row => {
        if (!active) return;
        setSection(row ?? null);
        if (row?.lesson_json) setLesson(JSON.parse(row.lesson_json) as Lesson);
        if (row?.source_refs_json) setSources(JSON.parse(row.source_refs_json) as SourceReference[]);
      }).catch(() => { if (active) setSection(null); });
    return () => { active = false; };
  }, [db, topicId, sectionId]);

  return <Page><ScrollView showsVerticalScrollIndicator={false}>
    <Title sub={section?.topic_title ?? 'Skill objective'}>{section?.title ?? 'Lesson'}</Title>
    {section?.description ? <Text style={{ color: colors.muted, lineHeight: 22, marginBottom: 12 }}>{section.description}</Text> : null}
    {lesson ? <>
      <Card><Text style={{ color: colors.ink, fontSize: 16, lineHeight: 24 }}>{lesson.overview}</Text></Card>
      <Text style={{ fontWeight: '800', fontSize: 17, color: colors.ink, marginTop: 12, marginBottom: 8 }}>Key points</Text>
      {lesson.keyPoints.map((point, index) => <Card key={`${index}-${point}`}><Text style={{ color: colors.ink, lineHeight: 22 }}>{index + 1}. {point}</Text></Card>)}
      <Text style={{ fontWeight: '800', fontSize: 17, color: colors.ink, marginTop: 12, marginBottom: 8 }}>Worked example</Text>
      <Card><Text style={{ color: colors.ink, lineHeight: 23 }}>{lesson.example}</Text></Card>
    </> : <Card><Text style={{ color: colors.muted }}>This imported category does not include lesson text. You can still practise its questions below.</Text></Card>}
    <Text style={{ fontWeight: '800', fontSize: 17, color: colors.ink, marginTop: 12, marginBottom: 8 }}>Official references</Text>
    {sources.map(source => <Card key={source.id} onPress={() => { void Linking.openURL(source.url); }}>
      <Text style={{ color: colors.brand, fontWeight: '700' }}>{source.title} ↗</Text>
      <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 }}>{source.version} · {source.scope}</Text>
    </Card>)}
    <Button title="Start knowledge check" onPress={() => router.push({ pathname: '/quiz', params: { topicId, sectionId, purpose: 'knowledge-check' } })} />
    <Button title="Practise exam questions" onPress={() => router.push({ pathname: '/quiz', params: { topicId, sectionId, purpose: 'exam-practice' } })} />
  </ScrollView></Page>;
}
