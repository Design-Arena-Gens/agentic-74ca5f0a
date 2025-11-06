"use client";

import { useMemo } from "react";

import { SummaryCard } from "@/components/summary-card";
import { useTracker } from "@/context/tracker-context";
import { formatDate, formatDateWithWeekday, getLastNDays, getWeekdayLabel, sumBy } from "@/lib/utils";

export default function DashboardPage() {
  const { workouts, meals, wellnessEntries, habits, goals } = useTracker();

  const sevenDayWindow = useMemo(() => getLastNDays(7), []);

  const workoutsThisWeek = workouts.filter((workout) => sevenDayWindow.includes(workout.date));
  const mealsToday = meals.filter((meal) => meal.date === sevenDayWindow.at(-1));
  const wellnessToday = wellnessEntries.find((entry) => entry.date === sevenDayWindow.at(-1));

  const totalWorkoutMinutes = sumBy(workoutsThisWeek, (workout) => workout.durationMinutes);
  const averageIntensityScore = workoutsThisWeek.length
    ? Math.round(
        (sumBy(workoutsThisWeek, (workout) =>
          ({ low: 1, moderate: 2, high: 3 } as const)[workout.intensity],
        ) /
          workoutsThisWeek.length) *
          100,
      ) /
      100
    : 0;

  const hydrationToday = wellnessToday?.waterIntakeCups ?? 0;
  const sleepToday = wellnessToday?.sleepHours ?? 0;

  const macrosToday = mealsToday.reduce(
    (acc, meal) => {
      acc.calories += meal.calories;
      acc.protein += meal.protein;
      acc.carbs += meal.carbs;
      acc.fats += meal.fats;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );

  const energyScore = (wellnessToday?.energyLevel ?? 0) / 5;
  const recoveryScore = Math.min(
    100,
    Math.round(
      Math.min(sleepToday / 8, 1) * 40 +
        Math.min(hydrationToday / 10, 1) * 30 +
        energyScore * 30,
    ),
  );

  const habitsProgress = habits.map((habit) => {
    const completionsThisWeek = habit.completedDates.filter((date) => sevenDayWindow.includes(date))
      .length;
    return {
      ...habit,
      completionsThisWeek,
      percentage: Math.min(100, Math.round((completionsThisWeek / habit.targetFrequencyPerWeek) * 100)),
    };
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 rounded-3xl bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-tight text-slate-500">Welcome back</p>
            <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
              Your daily routine at a glance
            </h1>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <div className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow">
              {formatDateWithWeekday(sevenDayWindow.at(-1) ?? "")}, {formatDate(sevenDayWindow.at(-1) ?? "")}
            </div>
            <a
              href="/daily-flow-fitness-tracker.docx"
              className="rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
            >
              Download Word template
            </a>
          </div>
        </div>
        <p className="max-w-3xl text-base text-slate-600">
          Keep momentum with a quick snapshot of training load, recovery signals, nutrition, and habits. Each
          module below links to a dedicated page for deeper planning and reflection.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Workouts this week"
          value={`${workoutsThisWeek.length} sessions`}
          hint={`Total ${totalWorkoutMinutes} min across the past 7 days`}
          accent="sky"
        />
        <SummaryCard
          title="Training intensity"
          value={`${averageIntensityScore.toFixed(2)} score`}
          hint="Scaled 1 (low) - 3 (high)"
          accent="violet"
        />
        <SummaryCard
          title="Hydration today"
          value={`${hydrationToday} cups`}
          hint="Stay between 8-10 cups for optimal recovery"
          accent="emerald"
        />
        <SummaryCard
          title="Sleep last night"
          value={`${sleepToday.toFixed(1)} hrs`}
          hint="Aim for 7.5+ hours on training phases"
          accent="amber"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Training streak</h2>
              <p className="text-sm text-slate-500">Sessions completed over the past seven days</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
              Goal: 5 sessions/week
            </span>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-3 text-center text-sm font-medium">
            {sevenDayWindow.map((day) => {
              const sessions = workouts.filter((workout) => workout.date === day);
              const totalMinutes = sumBy(sessions, (session) => session.durationMinutes);
              return (
                <div key={day} className="flex flex-col items-center gap-2">
                  <div className="text-xs text-slate-500">{getWeekdayLabel(day)}</div>
                  <div className="flex h-20 w-full items-end justify-center rounded-2xl border border-dashed border-slate-200 bg-gradient-to-t from-slate-100 to-white">
                    {totalMinutes ? (
                      <span className="mb-2 flex w-12 flex-col items-center rounded-xl bg-slate-900 px-1 py-1 text-[11px] font-semibold text-white leading-tight">
                        <span>{sessions.length}x</span>
                        <span>{totalMinutes}m</span>
                      </span>
                    ) : (
                      <span className="mb-4 h-2 w-10 rounded-full bg-slate-200" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Macros today</h2>
            <p className="text-sm text-slate-500">Calibrated from your logged meals</p>
            <div className="mt-4 space-y-4">
              {[
                { label: "Calories", value: macrosToday.calories, target: 2100 },
                { label: "Protein", value: macrosToday.protein, target: 140, unit: "g" },
                { label: "Carbs", value: macrosToday.carbs, target: 200, unit: "g" },
                { label: "Fats", value: macrosToday.fats, target: 70, unit: "g" },
              ].map((macro) => {
                const percentage = Math.min(100, Math.round((macro.value / macro.target) * 100));
                return (
                  <div key={macro.label} className="space-y-2">
                    <div className="flex items-center justify-between text-sm font-medium text-slate-600">
                      <span>{macro.label}</span>
                      <span>
                        {macro.value}
                        {macro.unit ?? ""} / {macro.target}
                        {macro.unit ?? ""}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Recovery score</h2>
            <p className="text-sm text-slate-500">Sleep + hydration + perceived energy</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-emerald-500 bg-emerald-50 text-2xl font-semibold text-emerald-700">
                {recoveryScore}%
              </div>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>Sleep contributes 40% of the score</li>
                <li>Hydration adds another 30%</li>
                <li>Energy check-ins round out the rest</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Weekly habits</h2>
              <p className="text-sm text-slate-500">Track consistency alongside training volume.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
              Planner page -&gt;
            </span>
          </div>
          <div className="mt-6 space-y-4">
            {habitsProgress.map((habit) => (
              <div key={habit.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-slate-700">
                    <span className="text-xl" aria-hidden>
                      {habit.icon}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{habit.name}</p>
                      <p className="text-xs text-slate-500">
                        {habit.completionsThisWeek} / {habit.targetFrequencyPerWeek} this week
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-slate-600">{habit.percentage}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-white">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-sky-400 to-sky-600"
                    style={{ width: `${habit.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Focus goals</h2>
              <p className="text-sm text-slate-500">High-leverage milestones mapped out in Planner.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
              Planner page -&gt;
            </span>
          </div>
          <div className="mt-6 space-y-4">
            {goals.map((goal) => (
              <article key={goal.id} className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <header className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">{goal.title}</h3>
                    <p className="text-xs text-slate-500">Target {formatDate(goal.targetDate)}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                    {goal.progress}%
                  </span>
                </header>
                <p className="text-sm text-slate-600">{goal.description}</p>
                <div className="h-2 rounded-full bg-white">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-violet-400 to-violet-600"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
