import { ActivityIndicator, Image, Text, View } from "react-native";

import { SvgUri } from "react-native-svg";

import { useThemeContext } from "../../contexts/ThemeContext";

const logoAsset = Image.resolveAssetSource(
  require("../../../assets/LOGO_CERRADO.svg"),
).uri;

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({
  message = "Carregando...",
}: LoadingScreenProps) {
  const { theme } = useThemeContext();

  return (
    <View
      className="flex-1 items-center justify-center"
      style={{
        backgroundColor: theme.COLORS.BACKGROUND,
      }}
    >
      <SvgUri uri={logoAsset} width={220} height={70} />

      <View className="mt-8 items-center">
        <ActivityIndicator size="large" color={theme.COLORS.RED_200} />

        <Text
          className="mt-4 text-sm font-medium"
          style={{
            color: theme.COLORS.TEXT_SECONDARY,
          }}
        >
          {message}
        </Text>
      </View>
    </View>
  );
}
