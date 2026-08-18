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

const Drawer = createDrawerNavigator();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          drawerType: "front",
          drawerStyle: {
            width: 280,
          },
        }}
        drawerContent={(props) => (
          <DrawerContentScrollView
            {...props}
            contentContainerStyle={{
              flex: 1,
            }}
          >
            <View className="px-6 py-8">
              <Text className="text-2xl font-extrabold text-zinc-900">
                CP <Text className="text-zinc-500">Estoque</Text>
              </Text>

              <Text className="mt-2 text-sm text-zinc-500">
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
          component={Home}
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
          component={Home}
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
