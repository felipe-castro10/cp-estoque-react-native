export const lightTheme = {
  COLORS: {
    BACKGROUND: "#F4F7FE",
    SURFACE: "#FFFFFF",
    BORDER: "#E5E8EB",
    TEXT_PRIMARY: "#333333",
    TEXT_SECONDARY: "#888888",
    HOVER: "#FAFBFC",

    BLUE_200: "#3498db",
    RED_200: "#d32f2f",
    GREEN_200: "#2ECC71",
    ORANGE_200: "#f37835",
    WHITE: "#FFFFFF",
  },
};

export const darkTheme = {
  COLORS: {
    BACKGROUND: "#000A0F",
    SURFACE: "#0D161B",
    BORDER: "#2C2C2C",
    TEXT_PRIMARY: "#FFFFFF",
    TEXT_SECONDARY: "#AAAAAA",
    HOVER: "#192227",

    BLUE_200: "#3498db",
    RED_200: "#d32f2f",
    GREEN_200: "#2ECC71",
    ORANGE_200: "#f37835",
    WHITE: "#FFFFFF",
  },
};

export type ThemeName = "light" | "dark";

export type AppTheme = typeof lightTheme | typeof darkTheme;
