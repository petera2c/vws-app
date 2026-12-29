import React, { useCallback, useEffect, useMemo, useState } from "react";
import { App, ConfigProvider, theme as antdTheme } from "antd";

import { ThemeContext } from "../../context";
import {
  applyTheme,
  getThemeOption,
  getThemePreference,
  readThemeToken,
  resolveTheme,
  setThemePreference,
  type ThemePreference,
} from "../../theme";

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    getThemePreference()
  );
  const [resolvedTheme, setResolvedTheme] = useState(() =>
    resolveTheme(getThemePreference())
  );
  const colorScheme = getThemeOption(resolvedTheme).colorScheme;

  useEffect(() => {
    applyTheme(preference);
    setResolvedTheme(resolveTheme(preference));

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = () => {
      if (getThemePreference() !== "system") return;
      applyTheme("system");
      setResolvedTheme(resolveTheme("system"));
    };

    media.addEventListener("change", handleSystemThemeChange);
    return () => media.removeEventListener("change", handleSystemThemeChange);
  }, [preference]);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    setThemePreference(nextPreference);
    setPreferenceState(nextPreference);
  }, []);

  const value = useMemo(
    () => ({
      colorScheme,
      preference,
      resolvedTheme,
      setPreference,
    }),
    [colorScheme, preference, resolvedTheme, setPreference]
  );

  let algorithm = antdTheme.defaultAlgorithm;
  if (colorScheme === "dark") algorithm = antdTheme.darkAlgorithm;

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider
        theme={{
          algorithm,
          token: {
            colorPrimary: readThemeToken("--accent") || "#2096f2",
          },
        }}
      >
        <App component={false}>{children}</App>
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;
