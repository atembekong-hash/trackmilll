import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';
import { useCalories, type MealType } from '@/context/CaloriesContext';
import { MEAL_META } from '@/components/Tracker';

const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

function defaultMealForNow(): MealType {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snack';
}

export default function AddEntryScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { addEntry } = useCalories();

  const [name, setName] = useState('');
  const [caloriesText, setCaloriesText] = useState('');
  const [meal, setMeal] = useState<MealType>(defaultMealForNow());
  const [touched, setTouched] = useState(false);

  const caloriesValue = useMemo(() => {
    const n = Number(caloriesText.replace(/[^0-9]/g, ''));
    return Number.isFinite(n) ? n : 0;
  }, [caloriesText]);

  const nameValid = name.trim().length > 0;
  const caloriesValid = caloriesValue > 0;
  const canSave = nameValid && caloriesValid;

  const save = () => {
    setTouched(true);
    if (!canSave) return;
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    addEntry({ name, calories: caloriesValue, meal });
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <KeyboardAwareScrollViewCompat
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 20,
          paddingTop: Platform.OS === 'web' ? 67 + 12 : 12,
          paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 24,
          gap: 20,
        }}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: c.foreground }]}>Add food</Text>
          <Pressable
            testID="close-add"
            hitSlop={8}
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.close,
              { backgroundColor: c.secondary, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="x" size={18} color={c.secondaryForeground} />
          </Pressable>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: c.mutedForeground }]}>
            What did you eat?
          </Text>
          <TextInput
            testID="food-name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Chicken salad"
            placeholderTextColor={c.mutedForeground}
            autoFocus
            returnKeyType="next"
            style={[
              styles.input,
              {
                backgroundColor: c.card,
                borderColor:
                  touched && !nameValid ? c.destructive : c.input,
                color: c.foreground,
                borderRadius: colors.radius,
              },
            ]}
          />
          {touched && !nameValid ? (
            <Text style={[styles.error, { color: c.destructive }]}>
              Give it a name
            </Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: c.mutedForeground }]}>
            Calories
          </Text>
          <TextInput
            testID="food-calories"
            value={caloriesText}
            onChangeText={(t) => setCaloriesText(t.replace(/[^0-9]/g, ''))}
            placeholder="0"
            placeholderTextColor={c.mutedForeground}
            keyboardType="number-pad"
            style={[
              styles.input,
              {
                backgroundColor: c.card,
                borderColor:
                  touched && !caloriesValid ? c.destructive : c.input,
                color: c.foreground,
                borderRadius: colors.radius,
              },
            ]}
          />
          <View style={styles.chips}>
            {[100, 250, 400, 600].map((v) => (
              <Pressable
                key={v}
                testID={`chip-${v}`}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.selectionAsync();
                  }
                  setCaloriesText(String(caloriesValue + v));
                }}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: c.secondary,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: c.secondaryForeground }]}>
                  +{v}
                </Text>
              </Pressable>
            ))}
          </View>
          {touched && !caloriesValid ? (
            <Text style={[styles.error, { color: c.destructive }]}>
              Enter the calories
            </Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: c.mutedForeground }]}>Meal</Text>
          <View style={styles.mealRow}>
            {MEALS.map((m) => {
              const selected = m === meal;
              return (
                <Pressable
                  key={m}
                  testID={`meal-${m}`}
                  onPress={() => {
                    if (Platform.OS !== 'web') {
                      Haptics.selectionAsync();
                    }
                    setMeal(m);
                  }}
                  style={({ pressed }) => [
                    styles.mealChip,
                    {
                      backgroundColor: selected ? c.primary : c.card,
                      borderColor: selected ? c.primary : c.border,
                      opacity: pressed ? 0.8 : 1,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <Feather
                    name={MEAL_META[m].icon}
                    size={16}
                    color={selected ? c.primaryForeground : c.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.mealText,
                      {
                        color: selected
                          ? c.primaryForeground
                          : c.cardForeground,
                      },
                    ]}
                  >
                    {MEAL_META[m].label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          testID="save-entry"
          onPress={save}
          style={({ pressed }) => [
            styles.save,
            {
              backgroundColor: c.primary,
              opacity: canSave ? (pressed ? 0.85 : 1) : 0.5,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="check" size={20} color={c.primaryForeground} />
          <Text style={[styles.saveText, { color: c.primaryForeground }]}>
            Log it
          </Text>
        </Pressable>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { gap: 8 },
  label: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  input: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  error: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  chips: { flexDirection: 'row', gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  mealRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mealChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  mealText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  save: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    marginTop: 8,
  },
  saveText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
});
