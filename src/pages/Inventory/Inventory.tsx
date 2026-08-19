import { useCallback, useEffect, useState } from "react";
import { Alert, RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { api } from "../../services/api";
import type { ICampaign } from "../../@types/campaign";

import { HeaderApp } from "../../components/HeaderApp/HeaderApp";
import { CardGrid } from "../../components/CardGrid/CardGrid";

import { useThemeContext } from "../../contexts/ThemeContext";
import { TableInventoryContent } from "../../components/TableInventoryContent/TableInventoryContent";

export function Inventory() {
  const [campaigns, setCampaigns] = useState<ICampaign[]>([]);

  const [refreshing, setRefreshing] = useState(false);

  const { theme } = useThemeContext();

  const fetchCampaigns = useCallback(async (searchQuery = "") => {
    try {
      const response = await api.get("/inventory-campaigns", {
        params: {
          q: searchQuery,
        },
      });

      const rawCampaigns = response.data.campaigns || response.data;

      const formattedCampaigns: ICampaign[] = rawCampaigns.map((raw: any) => ({
        id: raw._id.value,
        name: raw.props.name,
        status: raw.props.status,
        createdAt: raw.props.createdAt,
      }));

      setCampaigns(formattedCampaigns);
    } catch (error) {
      console.error("Erro ao buscar campanhas de inventário:", error);

      Alert.alert("Erro", "Erro ao carregar inventários.");
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  async function handleRefresh() {
    setRefreshing(true);

    try {
      await fetchCampaigns();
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
      {/* HEADER FIXO */}
      <View className="px-4 pt-3">
        <HeaderApp />
      </View>

      {/* CONTEÚDO */}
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
          paddingBottom: 40,
        }}
      >
        <TableInventoryContent
          data={campaigns}
          onCampaignUpdated={fetchCampaigns}
          onSearch={fetchCampaigns}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
