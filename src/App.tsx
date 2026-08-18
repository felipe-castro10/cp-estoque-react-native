import "./styles/global.css";

import { ActivityIndicator, View } from "react-native";

import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { KeyboardProvider } from "react-native-keyboard-controller";

import { AuthProvider, useAuth } from "./contexts/AuthContext";

import { AppNavigator } from "./navigation/AppNavigator";
import { SignIn } from "./pages/SignIn/SignIn";

import { LoadingScreen } from "./components/LoadingScreen/LoadingScreen";

import { useEffect, useState } from "react";
import { ThemeProvider } from "./contexts/themeContext";

const queryClient = new QueryClient();

function AppContent() {
  const { token, isLoading, isLoggingOut } = useAuth();

  const [showLoadingScreen, setShowLoadingScreen] = useState(false);

  useEffect(() => {
    if (token) {
      setShowLoadingScreen(true);

      const timer = setTimeout(() => {
        setShowLoadingScreen(false);
      }, 1500);

      return () => clearTimeout(timer);
    }

    setShowLoadingScreen(false);
  }, [token]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isLoggingOut) {
    return <LoadingScreen message="Encerrado sua sessão..." />;
  }

  if (token && showLoadingScreen) {
    return <LoadingScreen message="Preparando o seu ambiente..." />;
  }

  if (!token) {
    return <SignIn />;
  }

  return <AppNavigator />;
}

export default function App() {
  return (
    <KeyboardProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <AppContent />

            <StatusBar style="auto" />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </KeyboardProvider>
  );
}
