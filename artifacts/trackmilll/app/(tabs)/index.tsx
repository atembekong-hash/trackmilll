import React, { useMemo } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';
import { useCalories } from '@/context/CaloriesContext';
import { EntryRow, ProgressRing } from '@/components/Tracker';

export default function TodayScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { hydrated, entries, goal, deleteEntry, todayKey } = useCalories();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 84 + 24 : 84 + insets.bottom;

  const todayEntries = useMemo(
    () => entries.filter((e) => e.dateKey === todayKey),
    [entries, todayKey],
  );
  const consumed = useMemo(
    () => todayEntries.reduce((sum, e) => sum + e.calories, 0),
    [todayEntries],
  );

  const dateLabel = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    [todayKey],
  );

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <FlatList
        data={todayEntries}
        keyExtractor={(item) => item.id}
        scrollEnabled={todayEntries.length > 0}
        contentContainerStyle={{
          paddingTop: topInset + 12,
          paddingBottom: bottomPad,
          paddingHorizontal: 20,
          gap: 10,
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <View>
                <Text style={[styles.date, { color: c.mutedForeground }]}>
                  {dateLabel}
                </Text>
                <Text style={[styles.title, { color: c.foreground }]}>
                  Today
                </Text>
              </View>
              <Pressable
                testID="edit-goal"
                hitSlop={8}
                onPress={() => router.push('/goal')}
                style={({ pressed }) => [
                  styles.goalButton,
                  {
                    backgroundColor: c.secondary,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Feather name="target" size={18} color={c.secondaryForeground} />
              </Pressable>
            </View>
            <View style={styles.ringWrap}>
              <ProgressRing consumed={consumed} goal={goal} />
            </View>
            <Text style={[styles.sectionTitle, { color: c.foreground }]}>
              Logged today
            </Text>
          </View>
        }
        ListEmptyComponent={
          hydrated ? (
            <View style={styles.empty}>
              <Feather name="clipboard" size={28} color={c.mutedForeground} />
              <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
                Nothing logged yet. Tap + to add your first meal.
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <EntryRow entry={item} onDelete={deleteEntry} />
        )}
      />

      <Pressable
        testID="add-entry"
        onPress={() => {
          if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }
          router.push('/add');
        }}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: c.primary,
            bottom: (Platform.OS === 'web' ? 84 : 84 + insets.bottom) + 16,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <Feather name="plus" size={28} color={c.primaryForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { gap: 4, marginBottom: 8 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  date: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  title: { fontSize: 30, fontFamily: 'Inter_700Bold', marginTop: 2 },
  goalButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringWrap: { alignItems: 'center', paddingVertical: 20 },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 4,
    marginBottom: 6,
  },
  empty: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  radiusRef: { borderRadius: colors.radius },
});
