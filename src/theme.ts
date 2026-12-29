export type ThemeId = "light" | "dark";
export type ThemePreference = "system" | ThemeId;
export type ThemeColorScheme = "light" | "dark";

export type ThemeOption = {
  colorScheme: ThemeColorScheme;
  id: ThemeId;
  label: string;
};

export const themePreferenceKey = "theme";

export const themes: ThemeOption[] = [
  { colorScheme: "light", id: "light", label: "Light" },
  { colorScheme: "dark", id: "dark", label: "Dark" },
];

export const themePreferences: { id: ThemePreference; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

const isThemeId = (value: string): value is ThemeId => {
  for (const theme of themes) {
    if (theme.id === value) return true;
  }
  return false;
};

const isThemePreference = (value: string): value is ThemePreference => {
  if (value === "system") return true;
  return isThemeId(value);
};

export const getThemePreference = (): ThemePreference => {
  const stored = localStorage.getItem(themePreferenceKey);
  if (stored && isThemePreference(stored)) return stored;
  return "system";
};

export const getThemeOption = (themeId: ThemeId) => {
  for (const theme of themes) {
    if (theme.id === themeId) return theme;
  }
  return themes[0];
};

export const resolveTheme = (preference: ThemePreference): ThemeId => {
  if (preference !== "system") return preference;
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
};

export const readThemeToken = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export const applyTheme = (preference: ThemePreference) => {
  const themeId = resolveTheme(preference);
  const theme = getThemeOption(themeId);
  const root = document.documentElement;

  root.setAttribute("data-theme", themeId);
  root.style.colorScheme = theme.colorScheme;

  const themeColor = readThemeToken("--bg-page");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColor && themeColorMeta) themeColorMeta.setAttribute("content", themeColor);
};

export const setThemePreference = (preference: ThemePreference) => {
  localStorage.setItem(themePreferenceKey, preference);
  applyTheme(preference);
};

export const applyStoredTheme = () => {
  applyTheme(getThemePreference());
};
