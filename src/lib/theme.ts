const themePreferences = ["system", "light", "dark"] as const;

type ThemePreference = (typeof themePreferences)[number];
export type ResolvedTheme = Exclude<ThemePreference, "system">;

const defaultTheme: ThemePreference = "system";
export const themeStorageKey = "goomba-theme";
export const darkSchemeQuery = "(prefers-color-scheme: dark)";

export function applyTheme(preference: ThemePreference, systemIsDark = false): ResolvedTheme {
  const resolved: ResolvedTheme = preference === "system"
    ? (systemIsDark ? "dark" : "light")
    : preference;
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = resolved;
  return resolved;
}

// The parser runs this synchronously in <head>, before it reaches the body.
export const themeInitializationScript = `(() => {
  const options = ${JSON.stringify(themePreferences)};
  let preference = ${JSON.stringify(defaultTheme)};
  try {
    const saved = localStorage.getItem(${JSON.stringify(themeStorageKey)});
    if (options.includes(saved)) preference = saved;
  } catch {
    // Private or restricted contexts can block access to localStorage.
  }
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === "system"
    ? (window.matchMedia?.(${JSON.stringify(darkSchemeQuery)}).matches ? "dark" : "light")
    : preference;
})();`;
