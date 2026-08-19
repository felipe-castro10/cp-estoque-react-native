import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { HeaderApp } from "../../components/HeaderApp/HeaderApp";

import { useThemeContext } from "../../contexts/ThemeContext";
import { CardConfigsContent } from "../../components/CardConfigsContent/CardConfigContent";

export function Config() {
  const { theme } = useThemeContext();

  return (
    <SafeAreaView
      className="flex-1"
      style={{
        backgroundColor: theme.COLORS.BACKGROUND,
      }}
    >
      {/* HEADER FIXO */}
      <View className="px-4 pt-3">
        <HeaderApp />
      </View>

      {/* CONTEÚDO */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 40,
        }}
      >
        <CardConfigsContent />
      </ScrollView>
    </SafeAreaView>
  );
}
