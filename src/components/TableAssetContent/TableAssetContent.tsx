import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { TextInput, TouchableOpacity, View, Text } from "react-native";

import { Plus, Search } from "lucide-react-native";

import { NewAssetModal } from "../NewAssetModal/NewAssetModal";
import { AssetCard } from "../AssetCard/AssetCard";

import type { IAsset } from "../../@types/asset";
import type { HomeStackParamList } from "../../navigation/HomeStack";

import { useState } from "react";
import { useThemeContext } from "../../contexts/ThemeContext";

interface ListAssets {
  data: IAsset[];
  onAssetUpdated: () => void;
  onSearch: (query: string) => void;
  onSuccess: () => Promise<void> | void;
  onDeleteAsset: (id: string) => void;
}

export function TableAssetContent({
  data,
  onSearch,
  onDeleteAsset,
  onAssetUpdated,
}: ListAssets) {
  const [searchTerm, setSearchTerm] = useState("");

  const [isNewAssetModalOpen, setIsNewAssetModalOpen] = useState(false);

  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

  const { theme } = useThemeContext();

  function handleSearch(value: string) {
    setSearchTerm(value);
    onSearch(value);
  }

  return (
    <View>
      <Text
        className="mb-4 text-2xl font-bold"
        style={{
          color: theme.COLORS.TEXT_PRIMARY,
        }}
      >
        Gestão de Ativos
      </Text>

      <View
        className="mb-4 flex-row items-center rounded-full border px-4"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
          borderColor: theme.COLORS.BORDER,
        }}
      >
        <Search size={18} color={theme.COLORS.TEXT_SECONDARY} />

        <TextInput
          value={searchTerm}
          onChangeText={handleSearch}
          placeholder="Buscar por tag, nome..."
          placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
          className="ml-2 flex-1 py-3 text-sm"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        />
      </View>

      <View className="mb-5 flex-row gap-3">
        <TouchableOpacity className="flex-1 flex-row items-center justify-center rounded-full bg-orange-500 py-3">
          <Text className="font-bold text-white">Ação em Massa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 flex-row items-center justify-center rounded-full bg-blue-500 py-3"
          onPress={() => setIsNewAssetModalOpen(true)}
        >
          <Plus size={18} color="white" />

          <Text className="ml-2 font-bold text-white">Novo Ativo</Text>
        </TouchableOpacity>
      </View>

      {data.length === 0 ? (
        <View className="items-center py-10">
          <Text
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            Nenhum ativo encontrado.
          </Text>
        </View>
      ) : (
        data.map((asset) => (
          <AssetCard
            key={asset.id}
            asset={asset}
            selected={false}
            onToggle={() => {}}
            onView={() =>
              navigation.navigate("AssetDetails", {
                id: asset.id,
              })
            }
            onEdit={() => {}}
            onDelete={() => onDeleteAsset(asset.id)}
          />
        ))
      )}

      <NewAssetModal
        visible={isNewAssetModalOpen}
        onClose={() => setIsNewAssetModalOpen(false)}
        onAssetCreated={onAssetUpdated}
      />
    </View>
  );
}
