import { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { api } from "../../services/api";
import type { IAsset } from "../../@types/asset";

import { HeaderApp } from "../../components/HeaderApp/HeaderApp";
import { CardGrid } from "../../components/CardGrid/CardGrid";
import { TableAssetContent } from "../../components/TableAssetContent/TableAssetContent";

import { useThemeContext } from "../../contexts/ThemeContext";

export function Home() {
  const [assets, setAssets] = useState<IAsset[]>([]);

  const [refreshing, setRefreshing] = useState(false);

  const { theme } = useThemeContext();

  const fetchAssets = useCallback(async (searchQuery = "") => {
    try {
      const response = await api.get("/assets", {
        params: {
          q: searchQuery,
        },
      });

      const rawAssets = response.data.fetch || response.data;

      const formattedAssets: IAsset[] = rawAssets.map((raw: any) => ({
        id: raw._id.value,
        name: raw.props.name,
        patrimonyTag: raw.props.patrimonyTag,
        serialNumber: raw.props.serialNumber,
        brand: raw.props.brand,
        model: raw.props.model,
        status: raw.props.status,
        specs: raw.props.specs,
        purchaseDate: raw.props.purchaseDate,
        warrantyExpirationDate: raw.props.warrantyExpirationDate,
        createdBy: raw.props.createdBy,
        createdAt: raw.props.createdAt,
        images: raw.props.images,
      }));

      setAssets(formattedAssets);
    } catch (error) {
      console.error("Erro ao buscar ativos:", error);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  async function handleRefresh() {
    setRefreshing(true);

    try {
      await fetchAssets();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <SafeAreaView
      className="flex-1"
      style={{
        backgroundColor: theme.COLORS.BACKGROUND,
      }}
    >
      <View className="px-1.5 pt-2">
        <HeaderApp />
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.COLORS.BLUE_200}
          />
        }
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 32,
        }}
      >
        <CardGrid />

        <TableAssetContent
          data={assets}
          onAssetUpdated={fetchAssets}
          onSearch={fetchAssets}
          onSuccess={fetchAssets}
          onDeleteAsset={async (id) => {
            await api.delete(`/asset/${id}`);

            setAssets((current) => current.filter((asset) => asset.id !== id));
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
