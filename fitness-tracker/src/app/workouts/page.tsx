"use client";

import { useMemo, useState } from "react";

import { WorkoutForm } from "@/components/workout-form";
import { useTracker } from "@/context/tracker-context";
import { formatDateWithWeekday } from "@/lib/utils";

const categoryBadges: Record<string, string> = {
  cardio: "bg-sky-100 text-sky-800",
  strength: "bg-amber-100 text-amber-800",
  mobility: "bg-emerald-100 text-emerald-800",
  mindful: "bg-violet-100 text-violet-800",
};

const intensityLabel: Record<string, string> = {
  low: "Low",
  moderate: "Moderate",
  high: "High",
};

export default function WorkoutsPage() {
  const { workouts, removeWorkout } = useTracker();
  const [searchTerm, setSearchTerm] = useState("");

  const orderedWorkouts = useMemo(
    () =>
      [...workouts]
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter((workout) => workout.title.toLowerCase().includes(searchTerm.toLowerCase())),
    [workouts, searchTerm],
  );

  return (
    <div className="space-y-8">
      <header className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Training journal</h1>
        <p className="mt-2 text-base text-slate-600">
          Log each session, note learnings, and spot volume trends at a glance.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
          <span>
            Total sessions tracked: <strong className="text-slate-700">{workouts.length}</strong>
          </span>
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by workout title"
            className="w-full rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 sm:w-64"
            aria-label="Search workouts"
          />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <WorkoutForm />

        <section className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Recent sessions</h2>
              <p className="text-sm text-slate-500">Swipe down to revisit notes and remove if needed.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
              {orderedWorkouts.length} entries
            </span>
          </header>
          <div className="mt-4 space-y-4">
            {orderedWorkouts.map((workout) => (
              <article key={workout.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">{workout.title}</h3>
                    <p className="text-sm text-slate-500">{formatDateWithWeekday(workout.date)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide">
                    <span className={`rounded-full px-3 py-1 ${categoryBadges[workout.category]}`}>
                      {workout.category}
                    </span>
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-white">
                      {intensityLabel[workout.intensity]} intensity
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-slate-600">
                      {workout.durationMinutes} min
                    </span>
                  </div>
                </div>
                {workout.notes ? (
                  <p className="mt-3 text-sm text-slate-600">{workout.notes}</p>
                ) : null}
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeWorkout(workout.id)}
                    className="text-sm font-semibold text-rose-500 hover:text-rose-600"
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
            {orderedWorkouts.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No workouts match your search. Log a session to see it here.
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
