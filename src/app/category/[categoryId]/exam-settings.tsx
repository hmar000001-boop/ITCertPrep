import React from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button, Card, Page, Title, colors } from '../../../components/ui';
import { addDefaultCustomProfile, deleteMockExamProfile, getMockEligibleCount, getMockExamProfiles, saveMockExamProfile, type MockExamProfile } from '../../../features/quiz/mockExamProfiles';
import type { MockExamSelectionStrategy } from '../../../types/content';

interface CategorySettings { id: string; title: string; blueprint_version: string | null; blueprint_json: string | null }
type EditableProfile = MockExamProfile & { questionText: string; durationText: string };

export default function ExamSettingsScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string; profileId?: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [category, setCategory] = React.useState<CategorySettings | null>(null);
  const [profiles, setProfiles] = React.useState<EditableProfile[]>([]);
  const [available, setAvailable] = React.useState(0);
  const [canWeight, setCanWeight] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const loadSettings = React.useCallback(async () => {
    const [categoryRow, rows, count, topics] = await Promise.all([
      db.getFirstAsync<CategorySettings>('SELECT id,title,blueprint_version,blueprint_json FROM categories WHERE id=?', categoryId),
      getMockExamProfiles(db, categoryId),
      getMockEligibleCount(db, categoryId),
      db.getAllAsync<{ weight_percent: number }>('SELECT weight_percent FROM topics WHERE category_id=?', categoryId),
    ]);
    const weightTotal = topics.reduce((sum, item) => sum + Math.max(0, Number(item.weight_percent)), 0);
    return {
      category: categoryRow ?? null,
      available: count,
      canWeight: Math.abs(weightTotal - 100) < 0.01 && topics.length > 0,
      profiles: rows.map(row => ({ ...row, questionText: String(row.question_count), durationText: String(row.duration_minutes) })),
    };
  }, [db, categoryId]);
  const applySettings = React.useCallback((loaded: Awaited<ReturnType<typeof loadSettings>>) => {
    setCategory(loaded.category);
    setAvailable(loaded.available);
    setCanWeight(loaded.canWeight);
    setProfiles(loaded.profiles);
  }, []);
  React.useEffect(() => {
    let active = true;
    void loadSettings()
      .then(loaded => { if (active) applySettings(loaded); })
      .catch(() => { if (active) setError('Unable to load mock-exam settings.'); });
    return () => { active = false; };
  }, [applySettings, loadSettings]);

  const update = (id: string, patch: Partial<EditableProfile>) => setProfiles(items => items.map(item => item.id === id ? { ...item, ...patch } : item));
  const saveAll = async () => {
    setSaving(true); setError(null);
    try {
      for (const item of profiles) {
        const questionCount = Number(item.questionText);
        const durationMinutes = Number(item.durationText);
        await saveMockExamProfile(db, {
          id: item.id, categoryId, name: item.name, description: item.description,
          questionCount, durationMinutes,
          selectionStrategy: item.selection_strategy,
          sortOrder: item.sort_order, isDefault: Boolean(item.is_default), blueprintVersion: category?.blueprint_version,
        });
      }
      applySettings(await loadSettings());
      Alert.alert('Settings saved', 'Mock-exam profiles have been updated.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save mock-exam settings.');
    } finally { setSaving(false); }
  };

  const addProfile = async () => {
    setError(null);
    try { await addDefaultCustomProfile(db, categoryId, category?.blueprint_version ?? null); applySettings(await loadSettings()); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to create a mock profile.'); }
  };

  const removeProfile = (profile: EditableProfile) => Alert.alert('Delete mock profile?', `“${profile.name}” will be removed.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { void deleteMockExamProfile(db, profile.id).then(loadSettings).then(applySettings).catch(() => setError('Unable to delete the profile.')); } },
  ]);

  const cycleStrategy = (profile: EditableProfile) => {
    const next: MockExamSelectionStrategy = profile.selection_strategy === 'domain-weighted' ? 'balanced' : 'domain-weighted';
    if (next === 'domain-weighted' && !canWeight) { setError('This collection has no complete 100% domain-weight distribution. Use balanced sampling.'); return; }
    update(profile.id, { selection_strategy: next });
  };

  if (!category) return <Page><Title>Mock-exam settings</Title><Text style={{ color: colors.muted }}>Loading category settings…</Text></Page>;
  return <Page><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
    <Title sub={`${available} questions are currently approved for mock-exam sampling`}>Mock-Exam Settings</Title>
    <Card>
      <Text style={{ color: colors.ink, fontWeight: '800' }}>{category.title}</Text>
      <Text style={{ color: colors.muted, lineHeight: 20, marginTop: 6 }}>Configure one or more exam profiles. Each profile controls its own number of questions, timer and selection strategy. Profiles are stored with this category and do not affect other collections.</Text>
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 8 }}>Question count: 1–{available} · Duration: 1–600 minutes</Text>
    </Card>
    {profiles.map(profile => <Card key={profile.id}>
      <TextInput value={profile.name} onChangeText={value => update(profile.id, { name: value })} placeholder="Profile name" style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12, color: colors.ink, fontWeight: '800', fontSize: 16 }} />
      <TextInput value={profile.description} onChangeText={value => update(profile.id, { description: value })} placeholder="Description (optional)" multiline style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12, color: colors.ink, marginTop: 9, minHeight: 56 }} />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 5 }}>QUESTIONS</Text>
          <TextInput value={profile.questionText} onChangeText={value => update(profile.id, { questionText: value.replace(/[^0-9]/g, '') })} keyboardType="number-pad" placeholder="30" style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12, color: colors.ink }} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 5 }}>TIME (MINUTES)</Text>
          <TextInput value={profile.durationText} onChangeText={value => update(profile.id, { durationText: value.replace(/[^0-9]/g, '') })} keyboardType="number-pad" placeholder="45" style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12, color: colors.ink }} />
        </View>
      </View>
      <Button title={`Selection: ${profile.selection_strategy === 'domain-weighted' ? 'Domain-weighted' : 'Balanced by objective'} · change`} onPress={() => cycleStrategy(profile)} />
      <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 6 }}>{profile.is_default ? 'Default profile' : 'Custom profile'} · {profile.blueprint_version ? `Blueprint ${profile.blueprint_version}` : 'Collection-specific profile'}</Text>
      <Button title="Delete profile" onPress={() => removeProfile(profile)} />
    </Card>)}
    {error ? <Text accessibilityRole="alert" style={{ color: colors.red, lineHeight: 21, marginVertical: 8 }}>{error}</Text> : null}
    <Button title="Add another mock-exam profile" onPress={() => { void addProfile(); }} />
    <Button title={saving ? 'Saving…' : 'Save all settings'} disabled={saving || profiles.length === 0} onPress={() => { void saveAll(); }} />
    <Button title="Back to Mock Exams" onPress={() => router.replace({ pathname: '/category/[categoryId]/mock-exams', params: { categoryId } })} />
  </ScrollView></Page>;
}
