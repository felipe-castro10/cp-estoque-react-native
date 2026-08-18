import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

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

const ThemeContext = createContext<ThemeContextType>({} as ThemeContextType);

const THEME_STORAGE_KEY = "@CPEstoque:theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>("light");

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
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
  return useContext(ThemeContext);
}
