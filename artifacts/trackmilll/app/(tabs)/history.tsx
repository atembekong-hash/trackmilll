import React, { useMemo } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';
import { useCalories, type FoodEntry } from '@/context/CaloriesContext';

interface DaySummary {
  dateKey: string;
  total: number;
  count: number;
}

function formatDay(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return 'Today';
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return 'Yesterday';
  }
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function HistoryScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { entries, goal, todayKey } = useCalories();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 84 + 24 : 84 + insets.bottom;

  const days = useMemo<DaySummary[]>(() => {
    const map = new Map<string, { total: number; count: number }>();
    entries.forEach((e: FoodEntry) => {
      const existing = map.get(e.dateKey) ?? { total: 0, count: 0 };
      existing.total += e.calories;
      existing.count += 1;
      map.set(e.dateKey, existing);
    });
    return Array.from(map.entries())
      .map(([dateKey, v]) => ({ dateKey, total: v.total, count: v.count }))
      .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1));
  }, [entries]);

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <FlatList
        data={days}
        keyExtractor={(item) => item.dateKey}
        scrollEnabled={days.length > 0}
        contentContainerStyle={{
          paddingTop: topInset + 12,
          paddingBottom: bottomPad,
          paddingHorizontal: 20,
          gap: 10,
        }}
        ListHeaderComponent={
          <Text style={[styles.title, { color: c.foreground }]}>History</Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="calendar" size={28} color={c.mutedForeground} />
            <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
              Your logged days will show up here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const ratio = Math.min(item.total / goal, 1);
          const over = item.total > goal;
          const barColor = over ? c.warning : c.primary;
          return (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: c.card,
                  borderColor: c.border,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={styles.cardTop}>
                <Text style={[styles.day, { color: c.cardForeground }]}>
                  {formatDay(item.dateKey, todayKey)}
                </Text>
                <Text style={[styles.total, { color: over ? c.warning : c.cardForeground }]}>
                  {item.total.toLocaleString()} kcal
                </Text>
              </View>
              <View style={[styles.barTrack, { backgroundColor: c.muted }]}>
                <View
                  style={[
                    styles.barFill,
                    { backgroundColor: barColor, width: `${ratio * 100}%` },
                  ]}
                />
              </View>
              <Text style={[styles.meta, { color: c.mutedForeground }]}>
                {item.count} {item.count === 1 ? 'item' : 'items'} · goal{' '}
                {goal.toLocaleString()}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 30,
    fontFamily: 'Inter_700Bold',
    marginBottom: 12,
  },
  empty: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  day: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  total: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: 8, borderRadius: 4 },
  meta: { fontSize: 12, fontFamily: 'Inter_400Regular' },
});
