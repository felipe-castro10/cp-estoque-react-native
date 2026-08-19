import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  darkTheme,
  lightTheme,
  type AppTheme,
  type ThemeName,
} from "../styles/theme";

interface ThemeContextType {
  themeName: ThemeName;
  theme: AppTheme;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = React.createContext<ThemeContextType | null>(null);

const THEME_STORAGE_KEY = "@CPEstoque:theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeName] = React.useState<ThemeName>("light");

  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);

        if (savedTheme === "light" || savedTheme === "dark") {
          setThemeName(savedTheme);
        }
      } catch (error) {
        console.error("Erro ao carregar tema:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadTheme();
  }, []);

  async function toggleTheme() {
    const newTheme: ThemeName = themeName === "light" ? "dark" : "light";

    setThemeName(newTheme);

    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
      console.error("Erro ao salvar tema:", error);
    }
  }

  const theme = themeName === "light" ? lightTheme : darkTheme;

  if (isLoading) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        themeName,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = React.useContext(ThemeContext);

  if (!context) {
    throw new Error("useThemeContext deve ser usado dentro de ThemeProvider.");
  }

  return context;
}
