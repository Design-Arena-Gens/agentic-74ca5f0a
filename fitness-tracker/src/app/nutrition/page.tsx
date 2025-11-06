"use client";

import { useMemo } from "react";

import { MealForm } from "@/components/meal-form";
import { useTracker } from "@/context/tracker-context";
import { formatDateWithWeekday, getLastNDays, sumBy } from "@/lib/utils";

const mealTypeLabel: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export default function NutritionPage() {
  const { meals, removeMeal } = useTracker();
  const recentDays = useMemo(() => getLastNDays(5), []);

  const mealsByDay = useMemo(() => {
    return recentDays.map((day) => ({
      day,
      meals: meals.filter((meal) => meal.date === day),
    }));
  }, [meals, recentDays]);

  const weeklyCalories = sumBy(meals, (meal) => meal.calories);

  return (
    <div className="space-y-8">
      <header className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Fuel log</h1>
        <p className="mt-2 text-base text-slate-600">
          Monitor macros, note how meals support performance, and keep daily hydration in check.
        </p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-500">
          <span>
            Meals tracked this week: <strong className="text-slate-700">{meals.length}</strong>
          </span>
          <span>
            Weekly calories logged: <strong className="text-slate-700">{weeklyCalories}</strong>
          </span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <MealForm />

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Meals snapshot</h2>
              <p className="text-sm text-slate-500">Slide through the past five days.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
              {meals.length} total meals
            </span>
          </header>

          <div className="mt-4 space-y-4">
            {mealsByDay.map(({ day, meals: mealsForDay }) => (
              <article key={day} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <header className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700">{formatDateWithWeekday(day)}</h3>
                    <p className="text-xs text-slate-500">
                      {mealsForDay.length ? `${mealsForDay.length} logged meals` : "No entries yet"}
                    </p>
                  </div>
                  {mealsForDay.length ? (
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                      {sumBy(mealsForDay, (meal) => meal.calories)} cal
                    </span>
                  ) : null}
                </header>
                <div className="mt-4 space-y-3">
                  {mealsForDay.map((meal) => (
                    <div key={meal.id} className="rounded-2xl border border-slate-100 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-semibold text-slate-800">{meal.name}</h4>
                          <p className="text-xs text-slate-500">
                            {mealTypeLabel[meal.mealType]} - {meal.calories} cal
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                          <span className="rounded-full bg-slate-100 px-2 py-1">P {meal.protein}g</span>
                          <span className="rounded-full bg-slate-100 px-2 py-1">C {meal.carbs}g</span>
                          <span className="rounded-full bg-slate-100 px-2 py-1">F {meal.fats}g</span>
                        </div>
                      </div>
                      {meal.notes ? (
                        <p className="mt-3 text-xs text-slate-600">{meal.notes}</p>
                      ) : null}
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeMeal(meal.id)}
                          className="text-xs font-semibold text-rose-500 hover:text-rose-600"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                  {mealsForDay.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-4 text-center text-xs text-slate-500">
                      Use the form to log meals for this day.
                    </p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
