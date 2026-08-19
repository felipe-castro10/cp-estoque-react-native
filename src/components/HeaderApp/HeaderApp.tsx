import { useThemeContext } from "../../contexts/ThemeContext";
import { LogOut, Menu, Moon, Sun } from "lucide-react-native";

import { Image, Pressable, Text, TouchableOpacity, View } from "react-native";

import { DrawerActions, useNavigation } from "@react-navigation/native";

import { useAuth } from "../../contexts/AuthContext";

import { useEffect, useState } from "react";
import { api } from "../../services/api";

type User = {
  name: string;
  type: "admin" | "standard";
  urlPhoto?: string;
};

export function HeaderApp() {
  const navigation = useNavigation();

  const { signOut } = useAuth();

  const [user, setUser] = useState<User>();

  const { themeName, theme, toggleTheme } = useThemeContext();

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await api.get("/users/profile");

        setUser(response.data);
      } catch (error) {
        console.error("Erro ao buscar usuário:", error);
      }
    }

    loadUser();
  }, []);

  function openDrawer() {
    navigation.dispatch(DrawerActions.openDrawer());
  }

  async function handleLogout() {
    await signOut();
  }

  return (
    <View
      className="mb-1.5 flex-row items-center justify-between rounded-3xl px-4 py-3 shadow-sm"
      style={{
        backgroundColor: theme.COLORS.SURFACE,
      }}
    >
      <TouchableOpacity
        onPress={openDrawer}
        className="h-11 w-11 items-center justify-center rounded-full"
        style={{
          backgroundColor: theme.COLORS.BACKGROUND,
        }}
      >
        <Menu size={22} color={theme.COLORS.TEXT_PRIMARY} />
      </TouchableOpacity>

      <Pressable
        onPress={toggleTheme}
        className="h-10 w-10 items-center justify-center rounded-full"
      >
        {themeName === "light" ? (
          <Moon size={22} color={theme.COLORS.TEXT_SECONDARY} />
        ) : (
          <Sun size={22} color={theme.COLORS.TEXT_SECONDARY} />
        )}
      </Pressable>

      <View className="flex-1 px-3">
        <Text
          numberOfLines={1}
          className="text-right text-sm font-bold"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        >
          {user?.name ?? "Usuário"}
        </Text>

        <View className="self-end rounded-md border border-red-200 bg-red-50 px-2 py-1">
          <Text className="text-xs font-medium text-red-500">
            {user?.type ?? "standard"}
          </Text>
        </View>
      </View>

      {user?.urlPhoto ? (
        <Image
          source={{
            uri: user.urlPhoto,
          }}
          className="h-11 w-11 rounded-full"
        />
      ) : (
        <View
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{
            backgroundColor: theme.COLORS.BACKGROUND,
          }}
        >
          <Text
            className="font-bold"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            {user?.name?.charAt(0) ?? "U"}
          </Text>
        </View>
      )}

      <TouchableOpacity
        onPress={handleLogout}
        className="ml-2 h-11 w-11 items-center justify-center"
      >
        <LogOut size={20} color={theme.COLORS.TEXT_SECONDARY} />
      </TouchableOpacity>
    </View>
  );
}
