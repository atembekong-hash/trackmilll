import React, { useState } from 'react';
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
import { useCalories } from '@/context/CaloriesContext';

const PRESETS = [1500, 1800, 2000, 2200, 2500];

export default function GoalScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { goal, setGoal } = useCalories();
  const [text, setText] = useState(String(goal));

  const value = Number(text.replace(/[^0-9]/g, ''));
  const valid = Number.isFinite(value) && value > 0;

  const save = () => {
    if (!valid) return;
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setGoal(value);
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
          <Text style={[styles.title, { color: c.foreground }]}>
            Daily goal
          </Text>
          <Pressable
            testID="close-goal"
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

        <Text style={[styles.hint, { color: c.mutedForeground }]}>
          How many calories do you aim to eat per day?
        </Text>

        <TextInput
          testID="goal-input"
          value={text}
          onChangeText={(t) => setText(t.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          autoFocus
          style={[
            styles.input,
            {
              backgroundColor: c.card,
              borderColor: c.input,
              color: c.foreground,
              borderRadius: colors.radius,
            },
          ]}
        />

        <View style={styles.chips}>
          {PRESETS.map((p) => (
            <Pressable
              key={p}
              testID={`goal-${p}`}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.selectionAsync();
                }
                setText(String(p));
              }}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor:
                    String(p) === text ? c.primary : c.secondary,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      String(p) === text
                        ? c.primaryForeground
                        : c.secondaryForeground,
                  },
                ]}
              >
                {p.toLocaleString()}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          testID="save-goal"
          onPress={save}
          style={({ pressed }) => [
            styles.save,
            {
              backgroundColor: c.primary,
              opacity: valid ? (pressed ? 0.85 : 1) : 0.5,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="check" size={20} color={c.primaryForeground} />
          <Text style={[styles.saveText, { color: c.primaryForeground }]}>
            Save goal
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
  hint: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  input: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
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
