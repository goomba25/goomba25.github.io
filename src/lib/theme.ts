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

// 브라우저는 본문을 파싱하기 전에 <head>에서 이 스크립트를 동기적으로 실행합니다.
export const themeInitializationScript = `(() => {
  const options = ${JSON.stringify(themePreferences)};
  let preference = ${JSON.stringify(defaultTheme)};
  try {
    const saved = localStorage.getItem(${JSON.stringify(themeStorageKey)});
    if (options.includes(saved)) preference = saved;
  } catch {
    // 시크릿 모드나 제한된 환경에서는 localStorage에 접근하지 못할 수 있습니다.
  }
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === "system"
    ? (window.matchMedia?.(${JSON.stringify(darkSchemeQuery)}).matches ? "dark" : "light")
    : preference;
})();`;
