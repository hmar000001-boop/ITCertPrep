import React from 'react';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initializeDatabase } from '../db/database';
import { colors } from '../components/ui';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="itcertprep.db" onInit={initializeDatabase}>
        <Stack screenOptions={{ headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.ink, headerTitleStyle: { fontWeight: '700' }, contentStyle: { backgroundColor: colors.bg }, headerShadowVisible: false }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="category/[categoryId]" options={{ title: 'Domains' }} />
          <Stack.Screen name="category/[categoryId]/mock-exams" options={{ title: 'Mock Exams' }} />
          <Stack.Screen name="category/[categoryId]/exam-settings" options={{ title: 'Exam Settings' }} />
          <Stack.Screen name="topic/[topicId]" options={{ title: 'Skill objectives' }} />
          <Stack.Screen name="section/[topicId]/[sectionId]" options={{ title: 'Lesson' }} />
          <Stack.Screen name="quiz" options={{ title: 'Practice' }} />
          <Stack.Screen name="results" options={{ title: 'Your results' }} />
          <Stack.Screen name="bookmarks" options={{ title: 'Bookmarks' }} />
        </Stack>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
