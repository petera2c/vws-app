import React, { useCallback, useEffect, useMemo, useState } from "react";
import { App, ConfigProvider, theme as antdTheme } from "antd";

import { setAppMessage, setAppModal } from "../../antdMessage";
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

function AppMessageBridge(): null {
  const { message, modal } = App.useApp();

  useEffect(() => {
    setAppMessage(message);
    setAppModal(modal);
  }, [message, modal]);

  return null;
}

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

  const token = useMemo(() => {
    let colorBgBase = readThemeToken("--bg-surface") || "#fff";
    if (colorScheme === "dark")
      colorBgBase = readThemeToken("--bg-page") || "#121a22";

    return {
      colorPrimary: readThemeToken("--bg-accent") || "#2096f2",
      colorBgBase,
      colorTextBase: readThemeToken("--text-primary") || "#3a4046",
      colorError: readThemeToken("--danger") || "#f44336",
      colorBgContainer: readThemeToken("--bg-surface") || "#fff",
      colorBgElevated: readThemeToken("--bg-surface") || "#fff",
      colorBorder: readThemeToken("--border") || "#e1e6ea",
      colorText: readThemeToken("--text-primary") || "#3a4046",
      fontFamily: readThemeToken("--font-theme") || '"Nunito Sans", sans-serif',
    };
  }, [colorScheme, resolvedTheme]);

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider
        theme={{
          algorithm,
          token,
        }}
      >
        <App component={false}>
          <AppMessageBridge />
          {children}
        </App>
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;
