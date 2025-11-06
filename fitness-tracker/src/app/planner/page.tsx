"use client";

import { FormEvent, useMemo, useState } from "react";

import {
  createGoal,
  createHabit,
  createWellnessEntry,
  useTracker,
} from "@/context/tracker-context";
import { formatDateWithWeekday, getLastNDays, todayISO } from "@/lib/utils";

const habitIcons = ["WALK", "BREATH", "WATER", "REST", "LOG", "MEAL", "LIFT", "UNPLUG"];

export default function PlannerPage() {
  const {
    habits,
    toggleHabitCompletion,
    addHabit,
    goals,
    addGoal,
    updateGoalProgress,
    wellnessEntries,
    addWellnessEntry,
  } = useTracker();

  const [habitForm, setHabitForm] = useState({
    name: "Evening mobility reset",
    icon: habitIcons[2],
    targetFrequencyPerWeek: 3,
  });

  const [goalForm, setGoalForm] = useState({
    title: "Sub 50-minute 10k",
    description: "Blend speed endurance with tempo efforts and fueling dialed in.",
    targetDate: todayISO(),
  });

  const today = todayISO();
  const recentDays = useMemo(() => getLastNDays(7), []);
  const existingTodayCheckIn = wellnessEntries.find((entry) => entry.date === today);
  const [checkInForm, setCheckInForm] = useState({
    sleepHours: existingTodayCheckIn?.sleepHours ?? 7.2,
    waterIntakeCups: existingTodayCheckIn?.waterIntakeCups ?? 8,
    energyLevel: existingTodayCheckIn?.energyLevel ?? 4,
    mood: existingTodayCheckIn?.mood ?? "energized",
    notes: existingTodayCheckIn?.notes ?? "",
  });

  const handleCreateHabit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!habitForm.name.trim()) return;
    addHabit(
      createHabit({
        name: habitForm.name,
        icon: habitForm.icon,
        targetFrequencyPerWeek: habitForm.targetFrequencyPerWeek,
      }),
    );
    setHabitForm({ name: "", icon: habitIcons[0], targetFrequencyPerWeek: 3 });
  };

  const handleCreateGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!goalForm.title.trim()) return;
    addGoal(
      createGoal({
        title: goalForm.title,
        description: goalForm.description,
        targetDate: goalForm.targetDate,
        progress: 0,
      }),
    );
    setGoalForm({ title: "", description: "", targetDate: today });
  };

  const handleCheckInSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addWellnessEntry(
      createWellnessEntry({
        date: today,
        sleepHours: Number(checkInForm.sleepHours),
        waterIntakeCups: Number(checkInForm.waterIntakeCups),
        energyLevel: Number(checkInForm.energyLevel) as 1 | 2 | 3 | 4 | 5,
        mood: checkInForm.mood as typeof checkInForm.mood,
        notes: checkInForm.notes,
      }),
    );
  };

  return (
    <div className="space-y-8">
      <header className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Planner HQ</h1>
        <p className="mt-2 text-base text-slate-600">
          Design intentional routines, lock in supportive habits, and check in with recovery signals.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Weekly habits board</h2>
              <p className="text-sm text-slate-500">Tap a circle to mark the day complete.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">7-day loop</span>
          </header>
          <div className="mt-6 space-y-5">
            {habits.map((habit) => (
              <div key={habit.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-slate-700">
                    <span className="text-2xl" aria-hidden>{habit.icon}</span>
                    <div>
                      <p className="text-sm font-semibold">{habit.name}</p>
                      <p className="text-xs text-slate-500">
                        Target {habit.targetFrequencyPerWeek}x / week - {habit.completedDates.length} total completions
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                    Today {habit.completedDates.includes(today) ? "done" : "pending"}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-wide">
                  {recentDays.map((day) => {
                    const isDone = habit.completedDates.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleHabitCompletion(habit.id, day)}
                        className={`rounded-full border px-3 py-2 transition ${
                          isDone
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                        }`}
                        aria-pressed={isDone}
                        aria-label={`${habit.name} on ${formatDateWithWeekday(day)}`}
                      >
                        {formatDateWithWeekday(day).split(" ")[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </article>

        <aside className="space-y-6">
          <form onSubmit={handleCreateHabit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Add a habit</h3>
            <p className="text-sm text-slate-500">Select an icon and set your weekly cadence.</p>
            <div className="mt-4 space-y-4">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
                Habit name
                <input
                  value={habitForm.name}
                  onChange={(event) => setHabitForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  placeholder="e.g. Post-run mobility"
                  required
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {habitIcons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setHabitForm((prev) => ({ ...prev, icon }))}
                    className={`h-10 w-10 rounded-full border text-xl transition ${
                      habitForm.icon === icon
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                    }`}
                    aria-label={`Select icon ${icon}`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
                Target per week
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={habitForm.targetFrequencyPerWeek}
                  onChange={(event) =>
                    setHabitForm((prev) => ({ ...prev, targetFrequencyPerWeek: Number(event.target.value) }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
              >
                + Add habit
              </button>
            </div>
          </form>

          <form onSubmit={handleCreateGoal} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Add a focus goal</h3>
            <p className="text-sm text-slate-500">Anchor your next milestone.</p>
            <div className="mt-4 space-y-4">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
                Goal title
                <input
                  value={goalForm.title}
                  onChange={(event) => setGoalForm((prev) => ({ ...prev, title: event.target.value }))}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  placeholder="e.g. Stronger pull-ups"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
                Why it matters
                <textarea
                  value={goalForm.description}
                  onChange={(event) => setGoalForm((prev) => ({ ...prev, description: event.target.value }))}
                  rows={3}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  placeholder="What success looks like and key actions"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
                Target date
                <input
                  type="date"
                  value={goalForm.targetDate}
                  onChange={(event) => setGoalForm((prev) => ({ ...prev, targetDate: event.target.value }))}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
              >
                + Add goal
              </button>
            </div>
          </form>
        </aside>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Focus goals tracker</h2>
            <p className="text-sm text-slate-500">Update progress as you complete milestones.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
            {goals.length} active goals
          </span>
        </header>
        <div className="mt-6 space-y-4">
          {goals.map((goal) => (
            <article key={goal.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">{goal.title}</h3>
                  <p className="text-xs text-slate-500">Target date {formatDateWithWeekday(goal.targetDate)}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                  {goal.progress}%
                </span>
              </div>
              {goal.description ? <p className="mt-2 text-sm text-slate-600">{goal.description}</p> : null}
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={goal.progress}
                onChange={(event) => updateGoalProgress(goal.id, Number(event.target.value))}
                className="mt-4 h-2 w-full cursor-pointer rounded-full bg-white accent-slate-900"
              />
            </article>
          ))}
          {goals.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Goals you add appear here.
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Reflect & check in</h2>
            <p className="text-sm text-slate-500">
              Log today&apos;s recovery signals to keep the dashboard accurate.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
            {formatDateWithWeekday(today)}
          </span>
        </header>
        <form onSubmit={handleCheckInSubmit} className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
            Sleep (hrs)
            <input
              type="number"
              min={0}
              max={12}
              step={0.1}
              value={checkInForm.sleepHours}
              onChange={(event) => setCheckInForm((prev) => ({ ...prev, sleepHours: Number(event.target.value) }))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
            Water (cups)
            <input
              type="number"
              min={0}
              max={20}
              value={checkInForm.waterIntakeCups}
              onChange={(event) =>
                setCheckInForm((prev) => ({ ...prev, waterIntakeCups: Number(event.target.value) }))
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
            Energy level
            <input
              type="range"
              min={1}
              max={5}
              value={checkInForm.energyLevel}
              onChange={(event) =>
                setCheckInForm((prev) => ({ ...prev, energyLevel: Number(event.target.value) as 1 | 2 | 3 | 4 | 5 }))
              }
              className="h-2 cursor-pointer rounded-full bg-white accent-emerald-500"
            />
            <span className="text-xs text-slate-500">Level {checkInForm.energyLevel}</span>
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
            Mood
            <select
              value={checkInForm.mood}
              onChange={(event) =>
                setCheckInForm((prev) => ({ ...prev, mood: event.target.value as typeof prev.mood }))
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            >
              <option value="energized">Energized</option>
              <option value="balanced">Balanced</option>
              <option value="stressed">Stressed</option>
              <option value="tired">Tired</option>
            </select>
          </label>
          <label className="md:col-span-2 lg:col-span-4 flex flex-col gap-2 text-sm font-medium text-slate-600">
            Notes
            <textarea
              value={checkInForm.notes}
              onChange={(event) => setCheckInForm((prev) => ({ ...prev, notes: event.target.value }))}
              rows={3}
              placeholder="Highlights, soreness, gratitude, or mindset notes"
              className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <div className="md:col-span-2 lg:col-span-4 flex justify-end">
            <button
              type="submit"
              className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-500"
            >
              Save check-in
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
