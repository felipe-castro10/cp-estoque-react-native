import { View, Image, ActivityIndicator, Text } from "react-native";
import { SvgUri } from "react-native-svg";

const logoAsset = Image.resolveAssetSource(
  require("../../../assets/LOGO_CERRADO.svg"),
).uri;

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message }: LoadingScreenProps) {
  return (
    <View className="flex-1 items-center justify-center bg-zinc-50">
      <SvgUri uri={logoAsset} width={220} height={70} />

      <View className="mt-8 items-center">
        <ActivityIndicator size="large" color="#dc2626" />

        <Text className="mt-4 text-sm font-medium text-zinc-500">
          {message}
        </Text>
      </View>
    </View>
  );
}
