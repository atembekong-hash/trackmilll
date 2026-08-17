import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  meal: MealType;
  dateKey: string; // YYYY-MM-DD local
  createdAt: number;
}

interface CaloriesContextValue {
  hydrated: boolean;
  entries: FoodEntry[];
  goal: number;
  addEntry: (input: {
    name: string;
    calories: number;
    meal: MealType;
  }) => void;
  deleteEntry: (id: string) => void;
  setGoal: (goal: number) => void;
  todayKey: string;
}

const ENTRIES_KEY = 'trackmilll:entries';
const GOAL_KEY = 'trackmilll:goal';
const DEFAULT_GOAL = 2000;

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const CaloriesContext = createContext<CaloriesContextValue | null>(null);

export function CaloriesProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [goal, setGoalState] = useState<number>(DEFAULT_GOAL);
  const [todayKey, setTodayKey] = useState<string>(toDateKey(new Date()));

  useEffect(() => {
    (async () => {
      try {
        const [rawEntries, rawGoal] = await Promise.all([
          AsyncStorage.getItem(ENTRIES_KEY),
          AsyncStorage.getItem(GOAL_KEY),
        ]);
        if (rawEntries) {
          const parsed = JSON.parse(rawEntries) as FoodEntry[];
          if (Array.isArray(parsed)) setEntries(parsed);
        }
        if (rawGoal) {
          const g = Number(rawGoal);
          if (Number.isFinite(g) && g > 0) setGoalState(g);
        }
      } catch {
        // Corrupt storage — start fresh rather than crash.
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  // Keep "today" fresh if the app stays open across midnight.
  useEffect(() => {
    const interval = setInterval(() => {
      const key = toDateKey(new Date());
      setTodayKey((prev) => (prev === key ? prev : key));
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const persistEntries = useCallback((next: FoodEntry[]) => {
    AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const addEntry = useCallback(
    (input: { name: string; calories: number; meal: MealType }) => {
      const entry: FoodEntry = {
        id:
          Date.now().toString() + Math.random().toString(36).substring(2, 11),
        name: input.name.trim(),
        calories: Math.round(input.calories),
        meal: input.meal,
        dateKey: toDateKey(new Date()),
        createdAt: Date.now(),
      };
      setEntries((prev) => {
        const next = [entry, ...prev];
        persistEntries(next);
        return next;
      });
    },
    [persistEntries],
  );

  const deleteEntry = useCallback(
    (id: string) => {
      setEntries((prev) => {
        const next = prev.filter((e) => e.id !== id);
        persistEntries(next);
        return next;
      });
    },
    [persistEntries],
  );

  const setGoal = useCallback((next: number) => {
    const value = Math.max(1, Math.round(next));
    setGoalState(value);
    AsyncStorage.setItem(GOAL_KEY, String(value)).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      hydrated,
      entries,
      goal,
      addEntry,
      deleteEntry,
      setGoal,
      todayKey,
    }),
    [hydrated, entries, goal, addEntry, deleteEntry, setGoal, todayKey],
  );

  return (
    <CaloriesContext.Provider value={value}>
      {children}
    </CaloriesContext.Provider>
  );
}

export function useCalories(): CaloriesContextValue {
  const ctx = useContext(CaloriesContext);
  if (!ctx) {
    throw new Error('useCalories must be used within a CaloriesProvider');
  }
  return ctx;
}
