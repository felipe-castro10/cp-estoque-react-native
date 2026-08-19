import { ClipboardCheck, Eye, Plus, Search } from "lucide-react-native";

import { Pressable, Text, TextInput, View } from "react-native";

import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import type { ICampaign } from "../../@types/campaign";

import { formatDate } from "../../utils/formatData";

import { useThemeContext } from "../../contexts/ThemeContext";
import type { InventoryStackParamList } from "../../navigation/InventoryStack";
import { NewInventoryModal } from "../NewInventoryModal/NewInventoryModal";

interface TableInventoryContentProps {
  data: ICampaign[];
  onCampaignUpdated: () => void;
  onSearch: (query: string) => void;
}

export function TableInventoryContent({
  data,
  onCampaignUpdated,
  onSearch,
}: TableInventoryContentProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const [isNewCampaignModalOpen, setIsNewCampaignModalOpen] = useState(false);

  const navigation =
    useNavigation<NativeStackNavigationProp<InventoryStackParamList>>();

  const { theme } = useThemeContext();

  /*
   * ==========================================================
   * DEBOUNCE DA BUSCA
   * ==========================================================
   */

  useEffect(() => {
    const timeout = setTimeout(() => {
      onSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timeout);
  }, [searchTerm, onSearch]);

  /*
   * ==========================================================
   * STATUS
   * ==========================================================
   */

  function getStatusConfig(status: string) {
    if (status === "OPEN") {
      return {
        label: "Aberto",
        color: theme.COLORS.GREEN_200,
        background: "rgba(46, 204, 113, 0.10)",
      };
    }

    return {
      label: "Fechado",
      color: theme.COLORS.RED_200,
      background: "rgba(211, 47, 47, 0.10)",
    };
  }

  /*
   * ==========================================================
   * CARD
   * ==========================================================
   */

  function renderCampaignCard(campaign: ICampaign) {
    const status = getStatusConfig(campaign.status);

    const isClosed = campaign.status === "CLOSED";

    return (
      <View
        key={campaign.id}
        className="mb-4 rounded-2xl border p-4"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
          borderColor: theme.COLORS.BORDER,
        }}
      >
        {/* HEADER */}
        <View className="flex-row items-start justify-between">
          <View className="mr-3 flex-1">
            <Text
              numberOfLines={2}
              className="text-lg font-bold"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            >
              {campaign.name ?? "Sem nome"}
            </Text>

            <Text
              className="mt-1 text-xs"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              Criado em{" "}
              {campaign.createdAt ? formatDate(campaign.createdAt) : "-"}
            </Text>
          </View>

          {/* STATUS */}
          <View
            className="rounded-full px-3 py-1.5"
            style={{
              backgroundColor: status.background,
            }}
          >
            <Text
              className="text-xs font-bold"
              style={{
                color: status.color,
              }}
            >
              {status.label}
            </Text>
          </View>
        </View>

        {/* AÇÕES */}
        <View
          className="mt-4 flex-row justify-end border-t pt-3"
          style={{
            borderColor: theme.COLORS.BORDER,
          }}
        >
          {/* VISUALIZAR */}
          <Pressable
            onPress={() =>
              navigation.navigate("InventoryItems", {
                campaignId: campaign.id,
              })
            }
            className="mr-2 h-10 w-10 items-center justify-center rounded-full"
            style={{
              backgroundColor: theme.COLORS.BACKGROUND,
            }}
          >
            <Eye size={19} color={theme.COLORS.BLUE_200} />
          </Pressable>

          {/* AUDITAR */}
          <Pressable
            disabled={isClosed}
            onPress={() =>
              navigation.navigate("InventoryAudit", {
                campaignId: campaign.id,
              })
            }
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{
              backgroundColor: isClosed
                ? theme.COLORS.BORDER
                : theme.COLORS.BACKGROUND,
              opacity: isClosed ? 0.5 : 1,
            }}
          >
            <ClipboardCheck
              size={19}
              color={
                isClosed ? theme.COLORS.TEXT_SECONDARY : theme.COLORS.GREEN_200
              }
            />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View>
      {/* ========================================================
          TÍTULO
      ======================================================== */}

      <View className="mb-5">
        <Text
          className="text-2xl font-bold"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        >
          Gestão de Inventários
        </Text>

        <Text
          className="mt-1 text-sm"
          style={{
            color: theme.COLORS.TEXT_SECONDARY,
          }}
        >
          Gerencie suas campanhas de inventário.
        </Text>
      </View>

      {/* ========================================================
          BUSCA
      ======================================================== */}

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
          onChangeText={setSearchTerm}
          placeholder="Buscar por nome da campanha..."
          placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
          className="ml-2 flex-1 py-3 text-sm"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        />
      </View>

      {/* ========================================================
          NOVA CAMPANHA
      ======================================================== */}

      <Pressable
        onPress={() => setIsNewCampaignModalOpen(true)}
        className="mb-5 flex-row items-center justify-center rounded-full py-3"
        style={{
          backgroundColor: theme.COLORS.BLUE_200,
        }}
      >
        <Plus size={18} color="#ffffff" />

        <Text className="ml-2 font-bold text-white">Nova Campanha</Text>
      </Pressable>

      {/* ========================================================
          LISTA
      ======================================================== */}

      {data.length === 0 ? (
        <View
          className="items-center rounded-2xl px-6 py-12"
          style={{
            backgroundColor: theme.COLORS.SURFACE,
          }}
        >
          <Text
            className="text-center text-sm"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            Nenhuma campanha de inventário encontrada.
          </Text>
        </View>
      ) : (
        data.map(renderCampaignCard)
      )}

      {/* ========================================================
          MODAL
      ======================================================== */}

      <NewInventoryModal
        visible={isNewCampaignModalOpen}
        onClose={() => setIsNewCampaignModalOpen(false)}
        onCampaignCreated={onCampaignUpdated}
      />
    </View>
  );
}
