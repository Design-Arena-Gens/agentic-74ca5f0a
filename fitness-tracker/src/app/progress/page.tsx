"use client";

import { useMemo } from "react";

import { useTracker } from "@/context/tracker-context";
import { formatDate, getLastNDays, getWeekdayLabel, sumBy } from "@/lib/utils";

const gradientForValue = (value: number) => {
  if (value >= 80) return "from-emerald-400 to-emerald-600";
  if (value >= 50) return "from-sky-400 to-sky-600";
  return "from-rose-400 to-rose-600";
};

export default function ProgressPage() {
  const { workouts, meals, wellnessEntries, goals } = useTracker();
  const lastFourteenDays = useMemo(() => getLastNDays(14), []);

  const trainingTrend = lastFourteenDays.map((day) => {
    const sessions = workouts.filter((workout) => workout.date === day);
    const load = sumBy(sessions, (session) => session.durationMinutes * ({ low: 1, moderate: 1.5, high: 2 } as const)[session.intensity]);
    return {
      day,
      load,
      sessions: sessions.length,
    };
  });

  const nutritionTrend = lastFourteenDays.map((day) => {
    const mealsForDay = meals.filter((meal) => meal.date === day);
    return {
      day,
      calories: sumBy(mealsForDay, (meal) => meal.calories),
      protein: sumBy(mealsForDay, (meal) => meal.protein),
    };
  });

  const recoveryTrend = lastFourteenDays.map((day) => {
    const entry = wellnessEntries.find((wellness) => wellness.date === day);
    return {
      day,
      sleep: entry?.sleepHours ?? 0,
      hydration: entry?.waterIntakeCups ?? 0,
      energy: entry?.energyLevel ?? 0,
    };
  });

  const trainingLoadAverage = Math.round(
    trainingTrend.reduce((acc, day) => acc + day.load, 0) / trainingTrend.length,
  );

  const proteinAverage = Math.round(
    nutritionTrend.reduce((acc, day) => acc + day.protein, 0) / nutritionTrend.length,
  );

  return (
    <div className="space-y-8">
      <header className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Progress pulse</h1>
        <p className="mt-2 text-base text-slate-600">
          Understand how training, fueling, and recovery work together. Trends pull from your past two weeks
          of entries.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-sky-100 via-white to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Training load avg</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{trainingLoadAverage}</p>
            <p className="text-xs text-slate-500">Intensity-weighted minutes per day</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-emerald-100 via-white to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Protein avg</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{proteinAverage} g</p>
            <p className="text-xs text-slate-500">Daily average across fourteen days</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-violet-100 via-white to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Best sleep night</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {Math.max(...recoveryTrend.map((day) => day.sleep)).toFixed(1)} hrs
            </p>
            <p className="text-xs text-slate-500">Keep stacking consistent rest</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-amber-100 via-white to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Goals near target</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {goals.filter((goal) => goal.progress >= 70).length}
            </p>
            <p className="text-xs text-slate-500">Tune next steps in Planner</p>
          </div>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Training load</h2>
              <p className="text-sm text-slate-500">Intensity weighted volume by day</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">14-day view</span>
          </header>

          <div className="mt-6 grid grid-cols-14 gap-2">
            {trainingTrend.map((day) => {
              const height = Math.min(100, Math.round((day.load / (trainingLoadAverage || 1)) * 50) + day.sessions * 10);
              return (
                <div key={day.day} className="flex flex-col items-center gap-2">
                  <div className="text-xs text-slate-500">{getWeekdayLabel(day.day)}</div>
                  <div className="flex h-36 w-full items-end justify-center rounded-2xl bg-slate-50">
                    <div
                      className={`w-8 rounded-full bg-gradient-to-t ${gradientForValue(height)} text-[10px] font-semibold text-white`}
                      style={{ height: `${Math.max(4, height)}%` }}
                    >
                      <span className="flex h-full items-end justify-center pb-1">
                        {day.load ? Math.round(day.load) : ""}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Macro rhythm</h2>
              <p className="text-sm text-slate-500">Calories & protein logged each day</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">14-day view</span>
          </header>
          <div className="mt-6 space-y-5">
            {nutritionTrend.map((day) => {
              const caloriesPct = Math.min(100, Math.round((day.calories / 2200) * 100));
              const proteinPct = Math.min(100, Math.round((day.protein / 140) * 100));
              return (
                <div key={day.day} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>{formatDate(day.day)}</span>
                    <span>{day.calories} cal - {day.protein} g protein</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="h-2 rounded-full bg-white">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-600"
                        style={{ width: `${caloriesPct}%` }}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-white">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600"
                        style={{ width: `${proteinPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Recovery dashboard</h2>
            <p className="text-sm text-slate-500">Stacked view of sleep, water, and energy check-ins.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">14-day view</span>
        </header>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              label: "Sleep consistency",
              description: "Hours slept per night vs 7.5 target",
              data: recoveryTrend.map((day) => ({
                key: day.day,
                percentage: Math.min(100, Math.round((day.sleep / 7.5) * 100)),
                value: `${day.sleep.toFixed(1)} hrs`,
              })),
              gradient: "from-violet-400 to-violet-600",
            },
            {
              label: "Hydration",
              description: "Cups logged against 10 cup goal",
              data: recoveryTrend.map((day) => ({
                key: day.day,
                percentage: Math.min(100, Math.round((day.hydration / 10) * 100)),
                value: `${day.hydration} cups`,
              })),
              gradient: "from-sky-400 to-sky-600",
            },
            {
              label: "Energy check-in",
              description: "Self-reported scale 1-5",
              data: recoveryTrend.map((day) => ({
                key: day.day,
                percentage: Math.min(100, day.energy * 20),
                value: `Lvl ${day.energy}`,
              })),
              gradient: "from-emerald-400 to-emerald-600",
            },
          ].map((block) => (
            <article key={block.label} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <h3 className="text-sm font-semibold text-slate-800">{block.label}</h3>
              <p className="text-xs text-slate-500">{block.description}</p>
              <div className="mt-4 space-y-2">
                {block.data.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3 text-xs text-slate-600">
                    <span className="w-16 text-[11px] uppercase tracking-wide text-slate-400">
                      {getWeekdayLabel(item.key)}
                    </span>
                    <div className="h-2 flex-1 rounded-full bg-white">
                      <div
                        className={`h-2 rounded-full bg-gradient-to-r ${block.gradient}`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-[11px] font-semibold text-slate-500">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
