import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AuthContextData {
  token: string | null;
  isLoading: boolean;
  isLoggingOut: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext({} as AuthContextData);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    async function loadToken() {
      try {
        const storedToken = await AsyncStorage.getItem("cpestoque:token");

        setToken(storedToken);
      } catch (error) {
        console.error("Erro ao carregar token:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadToken();
  }, []);

  async function signIn(newToken: string) {
    await AsyncStorage.setItem("cpestoque:token", newToken);

    setToken(newToken);
  }

  async function signOut() {
    try {
      setIsLoggingOut(true);

      await AsyncStorage.removeItem("cpestoque:token");

      // Pequeno tempo para exibir o loading
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setToken(null);
    } catch (error) {
      console.error("Erro ao sair:", error);
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        isLoading,
        isLoggingOut,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
