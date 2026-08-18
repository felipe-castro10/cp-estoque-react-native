import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Home } from "../pages/Home/Home";
import { AssetDetails } from "../pages/AssetDetails/AssetDetails";

export type HomeStackParamList = {
  Home: undefined;
  AssetDetails: {
    id: string;
  };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Home" component={Home} />

      <Stack.Screen name="AssetDetails" component={AssetDetails} />
    </Stack.Navigator>
  );
}
