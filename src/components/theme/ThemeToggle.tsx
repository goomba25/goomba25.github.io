"use client";

import { useEffect, useState } from "react";
import {
  applyTheme,
  darkSchemeQuery,
  themeStorageKey,
  type ResolvedTheme,
} from "@/lib/theme";
import styles from "./ThemeToggle.module.css";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<ResolvedTheme | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const { themePreference } = root.dataset;

    if (themePreference === "dark" || themePreference === "light") {
      setTheme(themePreference);
      return;
    }

    const media = window.matchMedia?.(darkSchemeQuery);
    setTheme(applyTheme("system", media?.matches));

    function updateSystemTheme(event: MediaQueryListEvent) {
      if (root.dataset.themePreference === "system") {
        setTheme(applyTheme("system", event.matches));
      }
    }

    media?.addEventListener("change", updateSystemTheme);
    return () => media?.removeEventListener("change", updateSystemTheme);
  }, []);

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(applyTheme(next));

    try {
      localStorage.setItem(themeStorageKey, next);
    } catch {
      // The selection still applies for the current page session.
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-label="Dark mode"
      aria-checked={theme === "dark"}
      disabled={theme === null}
      className={styles.toggle}
      onClick={toggleTheme}
    >
      <span className={styles.track} aria-hidden="true">
        <svg className={styles.sun} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
        <svg className={styles.moon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 15.2A8.75 8.75 0 0 1 8.8 3.5a8.75 8.75 0 1 0 11.7 11.7Z" />
        </svg>
      </span>
    </button>
  );
}
