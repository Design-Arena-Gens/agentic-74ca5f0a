"use client";

import { useEffect, useState } from "react";

type Initializer<T> = T | (() => T);

export function useLocalStorage<T>(key: string, initializer: Initializer<T>) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") {
      return typeof initializer === "function"
        ? (initializer as () => T)()
        : initializer;
    }

    try {
      const stored = window.localStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored) as T;
      }
    } catch (error) {
      console.error("Failed to parse localStorage value", error);
    }

    return typeof initializer === "function"
      ? (initializer as () => T)()
      : initializer;
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Failed to write localStorage value", error);
    }
  }, [key, value]);

  return [value, setValue] as const;
}
