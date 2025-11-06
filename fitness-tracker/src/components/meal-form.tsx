"use client";

import { FormEvent, useState } from "react";

import { createMeal, useTracker } from "@/context/tracker-context";
import { todayISO } from "@/lib/utils";

const mealTypes = [
  { label: "Breakfast", value: "breakfast" },
  { label: "Lunch", value: "lunch" },
  { label: "Dinner", value: "dinner" },
  { label: "Snack", value: "snack" },
] as const;

export function MealForm() {
  const { addMeal } = useTracker();
  const [formState, setFormState] = useState({
    date: todayISO(),
    name: "",
    mealType: mealTypes[0]?.value ?? "breakfast",
    calories: 400,
    protein: 25,
    carbs: 35,
    fats: 14,
    notes: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formState.name.trim()) {
      return;
    }

    addMeal(
      createMeal({
        ...formState,
        calories: Number(formState.calories),
        protein: Number(formState.protein),
        carbs: Number(formState.carbs),
        fats: Number(formState.fats),
      }),
    );

    setFormState((prev) => ({
      ...prev,
      name: "",
      notes: "",
    }));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Add a meal</h3>
        <p className="text-sm text-slate-500">Track macros to align nutrition with your training.</p>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
        Meal description
        <input
          value={formState.name}
          onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
          placeholder="e.g. Roasted chickpea nourish bowl"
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
          Meal type
          <select
            value={formState.mealType}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, mealType: event.target.value as typeof prev.mealType }))
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            {mealTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Calories", key: "calories", min: 0, step: 10 },
          { label: "Protein (g)", key: "protein", min: 0, step: 1 },
          { label: "Carbs (g)", key: "carbs", min: 0, step: 1 },
          { label: "Fats (g)", key: "fats", min: 0, step: 1 },
        ].map((field) => (
          <label key={field.key} className="flex flex-col gap-2 text-sm font-medium text-slate-600">
            {field.label}
            <input
              type="number"
              min={field.min}
              step={field.step}
              value={formState[field.key as keyof typeof formState] as number}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  [field.key]: Number(event.target.value),
                }))
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </label>
        ))}
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-slate-600">
        Notes
        <textarea
          value={formState.notes}
          onChange={(event) => setFormState((prev) => ({ ...prev, notes: event.target.value }))}
          rows={3}
          placeholder="Preparation details or how the meal supported your training."
          className="rounded-xl border border-slate-200 px-3 py-2 text-base shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
        >
          + Save meal
        </button>
      </div>
    </form>
  );
}
