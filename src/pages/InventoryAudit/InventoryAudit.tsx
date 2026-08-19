import { useCallback, useEffect, useState } from "react";

import { Alert, RefreshControl, ScrollView, Text, View } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useNavigation, useRoute } from "@react-navigation/native";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { InventoryStackParamList } from "../../navigation/InventoryStack";
import { useThemeContext } from "../../contexts/ThemeContext";
import type { IAuditItem } from "../../@types/auditItem";
import { api } from "../../services/api";
import { HeaderApp } from "../../components/HeaderApp/HeaderApp";
import { CardGrid } from "../../components/CardGrid/CardGrid";
import { TableAuditContent } from "../../components/TableAuditContent/TableAuditContent";

type NavigationProp = NativeStackNavigationProp<InventoryStackParamList>;

type RouteProp = NativeStackScreenProps<
  InventoryStackParamList,
  "InventoryAudit"
>["route"];

export function InventoryAudit() {
  const navigation = useNavigation<NavigationProp>();

  const route = useRoute<RouteProp>();

  const { campaignId } = route.params;

  const { theme } = useThemeContext();

  const [items, setItems] = useState<IAuditItem[]>([]);

  const [campaignStatus, setCampaignStatus] = useState("OPEN");

  const [isLoading, setIsLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  /*
   * ==========================================================
   * BUSCAR ITENS DA AUDITORIA
   * ==========================================================
   */

  const fetchAuditItems = useCallback(async () => {
    try {
      const response = await api.get(
        `/inventory-campaigns/${campaignId}/items`,
      );

      setItems(response.data.items ?? []);

      /*
       * Se o backend enviar o status da campanha,
       * podemos capturá-lo aqui.
       *
       * Mantemos OPEN como fallback para preservar
       * o comportamento atual da sua aplicação Web.
       */
      if (response.data.campaignStatus) {
        setCampaignStatus(response.data.campaignStatus);
      } else if (response.data.status) {
        setCampaignStatus(response.data.status);
      }
    } catch (error) {
      console.error("Erro ao carregar auditoria:", error);

      Alert.alert("Erro", "Erro ao carregar dados da auditoria.");
    } finally {
      setIsLoading(false);
    }
  }, [campaignId]);

  /*
   * ==========================================================
   * CARREGAMENTO INICIAL
   * ==========================================================
   */

  useEffect(() => {
    fetchAuditItems();
  }, [fetchAuditItems]);

  /*
   * ==========================================================
   * REFRESH
   * ==========================================================
   */

  async function handleRefresh() {
    setRefreshing(true);

    try {
      await fetchAuditItems();
    } finally {
      setRefreshing(false);
    }
  }

  /*
   * ==========================================================
   * ATUALIZAR STATUS DO ITEM
   * ==========================================================
   */

  async function handleUpdateItemStatus(itemId: string, newStatus: string) {
    try {
      await api.patch("/inventory-items/audit", {
        itemId,
        status: newStatus,
      });

      Alert.alert("Sucesso", "Status atualizado com sucesso!");

      await fetchAuditItems();
    } catch (error) {
      console.error("Erro ao atualizar status:", error);

      Alert.alert("Erro", "Erro ao atualizar status do item.");
    }
  }

  /*
   * ==========================================================
   * FINALIZAR CAMPANHA
   * ==========================================================
   */

  function confirmFinishCampaign() {
    Alert.alert(
      "Finalizar inventário",
      "Tem certeza que deseja finalizar esta campanha? Após finalizar, os itens não poderão mais ser auditados.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Finalizar",
          style: "destructive",
          onPress: handleFinishCampaign,
        },
      ],
    );
  }

  async function handleFinishCampaign() {
    try {
      setIsLoading(true);

      await api.patch(`/inventory-campaigns/${campaignId}/finish`, {});

      Alert.alert("Sucesso", "Inventário finalizado com sucesso!");

      navigation.goBack();
    } catch (error) {
      console.error("Erro ao finalizar inventário:", error);

      Alert.alert("Erro", "Erro ao finalizar inventário.");
    } finally {
      setIsLoading(false);
    }
  }

  /*
   * ==========================================================
   * LOADING
   * ==========================================================
   */

  if (isLoading && items.length === 0) {
    return (
      <SafeAreaView
        className="flex-1"
        style={{
          backgroundColor: theme.COLORS.BACKGROUND,
        }}
      >
        <View className="px-4 pt-3">
          <HeaderApp />
        </View>

        <View className="flex-1 items-center justify-center px-6">
          <Text
            className="text-base"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            Carregando auditoria...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  /*
   * ==========================================================
   * RENDER
   * ==========================================================
   */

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
        <TableAuditContent
          items={items}
          campaignStatus={campaignStatus}
          onUpdateItemStatus={handleUpdateItemStatus}
          onFinish={confirmFinishCampaign}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
