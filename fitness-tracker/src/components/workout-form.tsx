"use client";

import { FormEvent, useState } from "react";

import { createWorkout, useTracker } from "@/context/tracker-context";
import { todayISO } from "@/lib/utils";

const categories = [
  { label: "Cardio", value: "cardio" },
  { label: "Strength", value: "strength" },
  { label: "Mobility", value: "mobility" },
  { label: "Mindful", value: "mindful" },
] as const;

const intensities = [
  { label: "Low", value: "low" },
  { label: "Moderate", value: "moderate" },
  { label: "High", value: "high" },
] as const;

export function WorkoutForm() {
  const { addWorkout } = useTracker();
  const [formState, setFormState] = useState({
    date: todayISO(),
    title: "",
    category: categories[0]?.value ?? "cardio",
    durationMinutes: 30,
    intensity: intensities[1]?.value ?? "moderate",
    notes: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formState.title.trim()) {
      return;
    }

    addWorkout(
      createWorkout({
        ...formState,
        durationMinutes: Number(formState.durationMinutes),
      }),
    );

    setFormState((prev) => ({
      ...prev,
      title: "",
      notes: "",
    }));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Log a new workout</h3>
        <p className="text-sm text-slate-500">
          Capture the session while it&apos;s fresh to keep your streak alive.
        </p>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
        Workout title
        <input
          name="title"
          value={formState.title}
          onChange={(event) => setFormState((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="e.g. Sunrise Tempo Run"
          className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          required
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
          Date
          <input
            type="date"
            value={formState.date}
            onChange={(event) => setFormState((prev) => ({ ...prev, date: event.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
          Category
          <select
            value={formState.category}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, category: event.target.value as typeof prev.category }))
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
          Intensity
          <select
            value={formState.intensity}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, intensity: event.target.value as typeof prev.intensity }))
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            {intensities.map((intensity) => (
              <option key={intensity.value} value={intensity.value}>
                {intensity.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
          Duration (minutes)
          <input
            type="number"
            min={5}
            max={180}
            value={formState.durationMinutes}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, durationMinutes: Number(event.target.value) }))
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
        Notes
        <textarea
          value={formState.notes}
          onChange={(event) => setFormState((prev) => ({ ...prev, notes: event.target.value }))}
          rows={3}
          placeholder="Key focus, how you felt, or what to tweak next time"
          className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
        >
          + Save workout
        </button>
      </div>
    </form>
  );
}
