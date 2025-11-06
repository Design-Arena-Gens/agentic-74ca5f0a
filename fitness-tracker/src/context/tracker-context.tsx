"use client";

import { createContext, useContext, useMemo } from "react";
import { v4 as uuid } from "uuid";

import type {
  Goal,
  Habit,
  TrackerContextValue,
  TrackerState,
  WellnessEntry,
  Workout,
  Meal,
} from "@/lib/types";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { todayISO } from "@/lib/utils";

const makeInitialState = (): TrackerState => {
  const today = todayISO();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const twoDaysAgo = new Date();
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

  const isoYesterday = yesterday.toISOString().slice(0, 10);
  const isoTwoDaysAgo = twoDaysAgo.toISOString().slice(0, 10);

  return {
    workouts: [
      {
        id: "workout-1",
        date: today,
        title: "Morning HIIT Circuit",
        category: "cardio",
        durationMinutes: 35,
        intensity: "high",
        notes: "Focused on speed ladder, battle ropes, and burpees.",
      },
      {
        id: "workout-2",
        date: isoYesterday,
        title: "Strength Training",
        category: "strength",
        durationMinutes: 45,
        intensity: "moderate",
        notes: "Full body session with focus on compound lifts.",
      },
      {
        id: "workout-3",
        date: isoTwoDaysAgo,
        title: "Mobility Flow",
        category: "mobility",
        durationMinutes: 25,
        intensity: "low",
        notes: "Hip openers, thoracic spine rotations, and ankle mobility.",
      },
    ],
    meals: [
      {
        id: "meal-1",
        date: today,
        name: "Blueberry Protein Oats",
        mealType: "breakfast",
        calories: 420,
        protein: 28,
        carbs: 52,
        fats: 12,
        notes: "Topped with chia seeds and almond butter.",
      },
      {
        id: "meal-2",
        date: today,
        name: "Grilled Salmon Bowl",
        mealType: "lunch",
        calories: 610,
        protein: 42,
        carbs: 48,
        fats: 28,
        notes: "Served with quinoa, greens, and citrus dressing.",
      },
      {
        id: "meal-3",
        date: isoYesterday,
        name: "Greek Yogurt Parfait",
        mealType: "snack",
        calories: 230,
        protein: 18,
        carbs: 30,
        fats: 6,
      },
    ],
    wellnessEntries: [
      {
        id: "wellness-1",
        date: today,
        sleepHours: 7.5,
        waterIntakeCups: 9,
        energyLevel: 4,
        mood: "energized",
        notes: "Felt strong during the HIIT session.",
      },
      {
        id: "wellness-2",
        date: isoYesterday,
        sleepHours: 6.2,
        waterIntakeCups: 7,
        energyLevel: 3,
        mood: "balanced",
        notes: "Consider winding down earlier tonight.",
      },
    ],
    habits: [
      {
        id: "habit-1",
        name: "10k Steps",
        icon: "WALK",
        targetFrequencyPerWeek: 5,
        completedDates: [isoTwoDaysAgo, isoYesterday],
      },
      {
        id: "habit-2",
        name: "Mindful Breathing",
        icon: "BREATH",
        targetFrequencyPerWeek: 4,
        completedDates: [isoYesterday],
      },
      {
        id: "habit-3",
        name: "Strength Mobility",
        icon: "MOBILITY",
        targetFrequencyPerWeek: 3,
        completedDates: [isoTwoDaysAgo],
      },
    ],
    goals: [
      {
        id: "goal-1",
        title: "Complete 12-Week Strength Cycle",
        description: "Progressively increase squat and deadlift loads while maintaining form.",
        targetDate: new Date(new Date().setMonth(new Date().getMonth() + 3))
          .toISOString()
          .slice(0, 10),
        progress: 45,
      },
      {
        id: "goal-2",
        title: "Improve Sleep Consistency",
        description: "Average 7.5 hours of sleep for four consecutive weeks.",
        targetDate: new Date(new Date().setMonth(new Date().getMonth() + 1))
          .toISOString()
          .slice(0, 10),
        progress: 30,
      },
    ],
  };
};

const TrackerContext = createContext<TrackerContextValue | null>(null);

export const TrackerProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useLocalStorage<TrackerState>(
    "fitness-tracker-state-v1",
    makeInitialState,
  );

  const value = useMemo<TrackerContextValue>(() => ({
    ...state,
    addWorkout: (workout: Workout) =>
      setState((prev) => ({
        ...prev,
        workouts: [workout, ...prev.workouts],
      })),
    removeWorkout: (id: string) =>
      setState((prev) => ({
        ...prev,
        workouts: prev.workouts.filter((workout) => workout.id !== id),
      })),
    addMeal: (meal: Meal) =>
      setState((prev) => ({
        ...prev,
        meals: [meal, ...prev.meals],
      })),
    removeMeal: (id: string) =>
      setState((prev) => ({
        ...prev,
        meals: prev.meals.filter((meal) => meal.id !== id),
      })),
    addWellnessEntry: (entry: WellnessEntry) =>
      setState((prev) => {
        const filtered = prev.wellnessEntries.filter((item) => item.date !== entry.date);
        return {
          ...prev,
          wellnessEntries: [entry, ...filtered],
        };
      }),
    addHabit: (habit: Habit) =>
      setState((prev) => ({
        ...prev,
        habits: [...prev.habits, habit],
      })),
    toggleHabitCompletion: (habitId: string, date: string) =>
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((habit) => {
          if (habit.id !== habitId) {
            return habit;
          }

          const completed = habit.completedDates.includes(date)
            ? habit.completedDates.filter((item) => item !== date)
            : [...habit.completedDates, date];

          return { ...habit, completedDates: completed };
        }),
      })),
    updateGoalProgress: (goalId: string, progress: number) =>
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((goal) =>
          goal.id === goalId ? { ...goal, progress: Math.min(100, Math.max(progress, 0)) } : goal,
        ),
      })),
    addGoal: (goal: Goal) =>
      setState((prev) => ({
        ...prev,
        goals: [...prev.goals, goal],
      })),
  }), [state, setState]);

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
};

export const useTracker = () => {
  const context = useContext(TrackerContext);
  if (!context) {
    throw new Error("useTracker must be used within a TrackerProvider");
  }
  return context;
};

export const createWorkout = (data: Omit<Workout, "id">): Workout => ({
  ...data,
  id: uuid(),
});

export const createMeal = (data: Omit<Meal, "id">): Meal => ({
  ...data,
  id: uuid(),
});

export const createWellnessEntry = (data: Omit<WellnessEntry, "id">): WellnessEntry => ({
  ...data,
  id: uuid(),
});

export const createHabit = (data: Omit<Habit, "id" | "completedDates">): Habit => ({
  ...data,
  id: uuid(),
  completedDates: [],
});

export const createGoal = (data: Omit<Goal, "id">): Goal => ({
  ...data,
  id: uuid(),
});
