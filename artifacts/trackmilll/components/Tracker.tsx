import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';
import type { FoodEntry, MealType } from '@/context/CaloriesContext';

export const MEAL_META: Record<
  MealType,
  { label: string; icon: keyof typeof Feather.glyphMap }
> = {
  breakfast: { label: 'Breakfast', icon: 'sunrise' },
  lunch: { label: 'Lunch', icon: 'sun' },
  dinner: { label: 'Dinner', icon: 'moon' },
  snack: { label: 'Snack', icon: 'coffee' },
};

export function ProgressRing({
  consumed,
  goal,
  size = 220,
}: {
  consumed: number;
  goal: number;
  size?: number;
}) {
  const c = useColors();
  const stroke = 16;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const ratio = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const over = consumed > goal;
  const remaining = goal - consumed;
  const ringColor = over ? c.warning : c.primary;

  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={c.muted}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={ringColor}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={circumference * (1 - ratio)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={StyleSheet.absoluteFill}>
        <View style={ringStyles.center}>
          <Text style={[ringStyles.big, { color: c.foreground }]}>
            {Math.abs(remaining).toLocaleString()}
          </Text>
          <Text style={[ringStyles.caption, { color: over ? c.warning : c.mutedForeground }]}>
            {over ? 'kcal over goal' : 'kcal remaining'}
          </Text>
          <Text style={[ringStyles.sub, { color: c.mutedForeground }]}>
            {consumed.toLocaleString()} / {goal.toLocaleString()}
          </Text>
        </View>
      </View>
    </View>
  );
}

const ringStyles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  big: { fontSize: 44, fontFamily: 'Inter_700Bold' },
  caption: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  sub: { fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 4 },
});

export function EntryRow({
  entry,
  onDelete,
}: {
  entry: FoodEntry;
  onDelete?: (id: string) => void;
}) {
  const c = useColors();
  const meta = MEAL_META[entry.meal];

  return (
    <View
      style={[
        rowStyles.row,
        { backgroundColor: c.card, borderColor: c.border, borderRadius: colors.radius },
      ]}
    >
      <View style={[rowStyles.iconWrap, { backgroundColor: c.accent }]}>
        <Feather name={meta.icon} size={18} color={c.accentForeground} />
      </View>
      <View style={rowStyles.info}>
        <Text
          style={[rowStyles.name, { color: c.cardForeground }]}
          numberOfLines={1}
        >
          {entry.name}
        </Text>
        <Text style={[rowStyles.meal, { color: c.mutedForeground }]}>
          {meta.label}
        </Text>
      </View>
      <Text style={[rowStyles.kcal, { color: c.cardForeground }]}>
        {entry.calories.toLocaleString()}
      </Text>
      {onDelete ? (
        <Pressable
          testID={`delete-${entry.id}`}
          hitSlop={8}
          onPress={() => {
            if (Platform.OS !== 'web') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }
            onDelete(entry.id);
          }}
          style={({ pressed }) => [
            rowStyles.delete,
            { opacity: pressed ? 0.5 : 1 },
          ]}
        >
          <Feather name="x" size={16} color={c.mutedForeground} />
        </Pressable>
      ) : null}
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  meal: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  kcal: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  delete: { padding: 4 },
});
