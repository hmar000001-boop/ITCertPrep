import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../../../components/ui';
import { getMockEligibleCount, getMockExamProfiles, type MockExamProfile } from '../../../features/quiz/mockExamProfiles';

interface CategorySummary { id: string; title: string; blueprint_json: string | null; blueprint_version: string | null }

export default function MockExamsScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [category, setCategory] = React.useState<CategorySummary | null>(null);
  const [profiles, setProfiles] = React.useState<MockExamProfile[]>([]);
  const [available, setAvailable] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    let active = true;
    (async () => {
      const [categoryRow, profileRows, count] = await Promise.all([
        db.getFirstAsync<CategorySummary>('SELECT id,title,blueprint_json,blueprint_version FROM categories WHERE id=?', categoryId),
        getMockExamProfiles(db, categoryId),
        getMockEligibleCount(db, categoryId),
      ]);
      if (active) { setCategory(categoryRow ?? null); setProfiles(profileRows); setAvailable(count); setLoading(false); }
    })().catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [db, categoryId]);

  const blueprintJson = category?.blueprint_json;
  let blueprint: { guideVersion?: string; effectiveFrom?: string; mockExamNote?: string; unscoredItemDisclosure?: string } | null = null;
  if (blueprintJson) {
    try { blueprint = JSON.parse(blueprintJson) as typeof blueprint; }
    catch { blueprint = null; }
  }

  if (loading) return <Page><Text style={{ color: colors.muted }}>Loading mock exams…</Text></Page>;
  return <Page><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
    <Title sub={`${available} mock-eligible questions available in this collection`}>Mock Exams</Title>
    {blueprint?.mockExamNote ? <Card><Text style={{ color: colors.muted, lineHeight: 21 }}>{blueprint.mockExamNote}</Text></Card> : <Text style={{ color: colors.muted, lineHeight: 21, marginBottom: 12 }}>Each mock exam uses its own saved question-count and time settings. You can create different short, standard and extended practice forms.</Text>}
    {profiles.length === 0 ? <Card><Text style={{ color: colors.ink, fontWeight: '700' }}>No mock exams configured yet.</Text><Text style={{ color: colors.muted, marginTop: 5 }}>Open exam settings to create a profile.</Text></Card> : profiles.map(profile => {
      const canStart = profile.question_count <= available;
      return <Card key={profile.id}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ flex: 1, color: colors.ink, fontSize: 17, fontWeight: '800' }}>{profile.name}</Text>
          {profile.is_default ? <Text style={{ color: colors.brand, fontSize: 11, fontWeight: '800' }}>DEFAULT</Text> : null}
        </View>
        {profile.description ? <Text style={{ color: colors.muted, marginTop: 6, lineHeight: 20 }}>{profile.description}</Text> : null}
        <Text style={{ color: colors.brand, marginTop: 10, fontWeight: '800' }}>{profile.question_count} questions · {profile.duration_minutes} minutes</Text>
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{profile.selection_strategy === 'domain-weighted' ? 'Domain-weighted sampling' : 'Balanced objective sampling'} · {profile.question_count <= available ? `${available} eligible in bank` : `Only ${available} eligible questions available`}</Text>
        <Button title={canStart ? `Start ${profile.question_count}-question exam` : 'Unavailable — adjust settings'} disabled={!canStart} onPress={() => router.push({ pathname: '/quiz', params: { categoryId, mode: 'mock', profileId: profile.id } })} />
        <Button title="Edit profile" onPress={() => router.push({ pathname: '/category/[categoryId]/exam-settings', params: { categoryId, profileId: profile.id } })} />
      </Card>;
    })}
    <Button title="Manage mock-exam settings" onPress={() => router.push({ pathname: '/category/[categoryId]/exam-settings', params: { categoryId } })} />
  </ScrollView></Page>;
}
