import { useThemeContext } from "../contexts/ThemeContext";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { NavigationContainer, DrawerActions } from "@react-navigation/native";

import {
  LayoutDashboard,
  MonitorDot,
  Package,
  UserCog,
  Settings,
  Menu,
} from "lucide-react-native";

import { TouchableOpacity, View, Text } from "react-native";
import { Home } from "../pages/Home/Home";
import { HomeStack } from "./HomeStack";
import { Users } from "../pages/Users/Users";
import { Config } from "../pages/Config/Config";
import { Inventory } from "../pages/Inventory/Inventory";
import { InventoryStack } from "./InventoryStack";

const Drawer = createDrawerNavigator();

export function AppNavigator() {
  const { theme } = useThemeContext();
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          drawerType: "front",

          drawerStyle: {
            width: 280,
            backgroundColor: theme.COLORS.SURFACE,
          },

          drawerActiveTintColor: theme.COLORS.BLUE_200,

          drawerInactiveTintColor: theme.COLORS.TEXT_SECONDARY,

          drawerActiveBackgroundColor: theme.COLORS.HOVER,
        }}
        drawerContent={(props) => (
          <DrawerContentScrollView
            {...props}
            contentContainerStyle={{
              flex: 1,
            }}
          >
            <View className="px-6 py-8">
              <Text
                className="text-2xl font-extrabold"
                style={{
                  color: theme.COLORS.TEXT_PRIMARY,
                }}
              >
                CP{" "}
                <Text
                  style={{
                    color: theme.COLORS.TEXT_SECONDARY,
                  }}
                >
                  Estoque
                </Text>
              </Text>

              <Text
                className="mt-2 text-sm"
                style={{
                  color: theme.COLORS.TEXT_SECONDARY,
                }}
              >
                Gestão de ativos
              </Text>
            </View>

            <DrawerItemList {...props} />

            <View className="mt-auto px-6 pb-8">
              <Text className="text-xs text-zinc-400">CP Estoque v1.0</Text>
            </View>
          </DrawerContentScrollView>
        )}
      >
        <Drawer.Screen
          name="Home"
          component={HomeStack}
          options={{
            title: "Ativos",
            drawerIcon: ({ color, size }) => (
              <MonitorDot color={color} size={size} />
            ),
          }}
        />

        <Drawer.Screen
          name="Dashboard"
          component={Home}
          options={{
            title: "Dashboard",
            drawerIcon: ({ color, size }) => (
              <LayoutDashboard color={color} size={size} />
            ),
          }}
        />

        <Drawer.Screen
          name="Inventário"
          component={InventoryStack}
          options={{
            title: "Inventário",
            drawerIcon: ({ color, size }) => (
              <Package color={color} size={size} />
            ),
          }}
        />

        <Drawer.Screen
          name="Usuários"
          component={Users}
          options={{
            title: "Usuários",
            drawerIcon: ({ color, size }) => (
              <UserCog color={color} size={size} />
            ),
          }}
        />

        <Drawer.Screen
          name="Configurações"
          component={Config}
          options={{
            title: "Configurações",
            drawerIcon: ({ color, size }) => (
              <Settings color={color} size={size} />
            ),
          }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}
