import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { Inventory } from "../pages/Inventory/Inventory";
import { InventoryAudit } from "../pages/InventoryAudit/InventoryAudit";

export type InventoryStackParamList = {
  Inventory: undefined;

  InventoryItems: {
    campaignId: string;
  };

  InventoryAudit: {
    campaignId: string;
  };
};

const Stack = createNativeStackNavigator<InventoryStackParamList>();

export function InventoryStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Inventory" component={Inventory} />

      <Stack.Screen name="InventoryAudit" component={InventoryAudit} />
    </Stack.Navigator>
  );
}
