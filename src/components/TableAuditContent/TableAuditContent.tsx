import {
  AlertTriangle,
  CheckCircle2,
  Check,
  Edit2,
  Search,
  XCircle,
} from "lucide-react-native";

import { Pressable, Text, TextInput, View } from "react-native";

import { useMemo, useState } from "react";

import type { IAuditItem } from "../../@types/auditItem";

import { useThemeContext } from "../../contexts/ThemeContext";
import { ReassignAssetModal } from "../ReassignAssetModal/ReassignAssetModal";

interface TableAuditContentProps {
  items: IAuditItem[];
  campaignStatus: string;
  onUpdateItemStatus: (itemId: string, newStatus: string) => void;
  onFinish: () => void;
}

export function TableAuditContent({
  items,
  campaignStatus,
  onUpdateItemStatus,
  onFinish,
}: TableAuditContentProps) {
  const [search, setSearch] = useState("");

  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);

  const [itemToReassign, setItemToReassign] = useState<string | null>(null);

  const { theme } = useThemeContext();

  /*
   * ==========================================================
   * BUSCA
   * ==========================================================
   */

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    if (!normalizedSearch) {
      return items;
    }

    return items.filter(
      (item) =>
        item.assetName.toLowerCase().includes(normalizedSearch) ||
        item.assetPatrimony.toLowerCase().includes(normalizedSearch) ||
        item.assetBrand.toLowerCase().includes(normalizedSearch) ||
        item.assetModel.toLowerCase().includes(normalizedSearch),
    );
  }, [items, search]);

  /*
   * ==========================================================
   * STATUS
   * ==========================================================
   */

  function getStatusConfig(status: string) {
    switch (status) {
      case "FOUND":
        return {
          label: "Encontrado",
          color: theme.COLORS.GREEN_200,
          background: "rgba(46, 204, 113, 0.10)",
        };

      case "DAMAGED":
        return {
          label: "Avariado",
          color: theme.COLORS.ORANGE_200,
          background: "rgba(243, 120, 53, 0.10)",
        };

      case "MISSING":
        return {
          label: "Não encontrado",
          color: theme.COLORS.RED_200,
          background: "rgba(211, 47, 47, 0.10)",
        };

      default:
        return {
          label: "Pendente",
          color: theme.COLORS.BLUE_200,
          background: "rgba(52, 152, 219, 0.10)",
        };
    }
  }

  /*
   * ==========================================================
   * CARD
   * ==========================================================
   */

  function renderAuditCard(item: IAuditItem) {
    const status = getStatusConfig(item.status);

    const isOpen = campaignStatus === "OPEN";

    return (
      <View
        key={item.itemId}
        className="mb-4 rounded-2xl border p-4"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
          borderColor: theme.COLORS.BORDER,
        }}
      >
        {/* ====================================================
            CABEÇALHO
        ==================================================== */}

        <View className="flex-row items-start justify-between">
          <View className="mr-3 flex-1">
            <Text
              numberOfLines={2}
              className="text-base font-bold"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            >
              {item.assetName}
            </Text>

            <Text
              className="mt-1 text-xs"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              Patrimônio: {item.assetPatrimony}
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

        {/* ====================================================
            MARCA / MODELO
        ==================================================== */}

        <View
          className="mt-4 rounded-xl p-3"
          style={{
            backgroundColor: theme.COLORS.BACKGROUND,
          }}
        >
          <Text
            className="text-sm font-semibold"
            style={{
              color: theme.COLORS.TEXT_PRIMARY,
            }}
          >
            {item.assetBrand || "Sem marca"}
          </Text>

          <Text
            className="mt-1 text-xs"
            style={{
              color: theme.COLORS.TEXT_SECONDARY,
            }}
          >
            {item.assetModel || "Sem modelo"}
          </Text>
        </View>

        {/* ====================================================
            AÇÕES
        ==================================================== */}

        {isOpen ? (
          <View
            className="mt-4 border-t pt-4"
            style={{
              borderColor: theme.COLORS.BORDER,
            }}
          >
            <Text
              className="mb-3 text-xs font-semibold uppercase"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              Ação da auditoria
            </Text>

            <View className="flex-row flex-wrap gap-2">
              {/* ENCONTRADO */}
              <Pressable
                onPress={() => onUpdateItemStatus(item.itemId, "FOUND")}
                className="flex-row items-center rounded-xl px-3 py-3"
                style={{
                  backgroundColor: "rgba(46, 204, 113, 0.10)",
                }}
              >
                <CheckCircle2 size={18} color={theme.COLORS.GREEN_200} />

                <Text
                  className="ml-2 text-xs font-bold"
                  style={{
                    color: theme.COLORS.GREEN_200,
                  }}
                >
                  Encontrado
                </Text>
              </Pressable>

              {/* AVARIADO */}
              <Pressable
                onPress={() => onUpdateItemStatus(item.itemId, "DAMAGED")}
                className="flex-row items-center rounded-xl px-3 py-3"
                style={{
                  backgroundColor: "rgba(243, 120, 53, 0.10)",
                }}
              >
                <AlertTriangle size={18} color={theme.COLORS.ORANGE_200} />

                <Text
                  className="ml-2 text-xs font-bold"
                  style={{
                    color: theme.COLORS.ORANGE_200,
                  }}
                >
                  Avariado
                </Text>
              </Pressable>

              {/* NÃO ENCONTRADO */}
              <Pressable
                onPress={() => onUpdateItemStatus(item.itemId, "MISSING")}
                className="flex-row items-center rounded-xl px-3 py-3"
                style={{
                  backgroundColor: "rgba(211, 47, 47, 0.10)",
                }}
              >
                <XCircle size={18} color={theme.COLORS.RED_200} />

                <Text
                  className="ml-2 text-xs font-bold"
                  style={{
                    color: theme.COLORS.RED_200,
                  }}
                >
                  Não encontrado
                </Text>
              </Pressable>

              {/* REATRIBUIR */}
              <Pressable
                onPress={() => {
                  setItemToReassign(item.itemId);

                  setIsReassignModalOpen(true);
                }}
                className="flex-row items-center rounded-xl px-3 py-3"
                style={{
                  backgroundColor: "rgba(99, 102, 241, 0.10)",
                }}
              >
                <Edit2 size={18} color="#6366f1" />

                <Text className="ml-2 text-xs font-bold text-indigo-500">
                  Reatribuir
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View
            className="mt-4 flex-row items-center justify-between border-t pt-4"
            style={{
              borderColor: theme.COLORS.BORDER,
            }}
          >
            <Text
              className="text-xs font-semibold"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              Auditoria finalizada
            </Text>

            <Check size={18} color={theme.COLORS.GREEN_200} />
          </View>
        )}
      </View>
    );
  }

  /*
   * ==========================================================
   * RENDER
   * ==========================================================
   */

  return (
    <View>
      {/* TÍTULO */}

      <View className="mb-5">
        <Text
          className="text-2xl font-bold"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        >
          Execução de Auditoria
        </Text>

        <Text
          className="mt-1 text-sm"
          style={{
            color: theme.COLORS.TEXT_SECONDARY,
          }}
        >
          Confira cada ativo e atualize seu status.
        </Text>
      </View>

      {/* BUSCA */}

      <View
        className="mb-4 flex-row items-center rounded-full border px-4"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
          borderColor: theme.COLORS.BORDER,
        }}
      >
        <Search size={18} color={theme.COLORS.TEXT_SECONDARY} />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar por nome, patrimônio..."
          placeholderTextColor={theme.COLORS.TEXT_SECONDARY}
          className="ml-2 flex-1 py-3 text-sm"
          style={{
            color: theme.COLORS.TEXT_PRIMARY,
          }}
        />
      </View>

      {/* RESUMO */}

      <View
        className="mb-5 rounded-2xl border p-4"
        style={{
          backgroundColor: theme.COLORS.SURFACE,
          borderColor: theme.COLORS.BORDER,
        }}
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text
              className="text-xs"
              style={{
                color: theme.COLORS.TEXT_SECONDARY,
              }}
            >
              Total de itens
            </Text>

            <Text
              className="mt-1 text-2xl font-bold"
              style={{
                color: theme.COLORS.TEXT_PRIMARY,
              }}
            >
              {items.length}
            </Text>
          </View>

          <View
            className="rounded-full px-3 py-1.5"
            style={{
              backgroundColor:
                campaignStatus === "OPEN"
                  ? "rgba(46, 204, 113, 0.10)"
                  : "rgba(52, 152, 219, 0.10)",
            }}
          >
            <Text
              className="text-xs font-bold"
              style={{
                color:
                  campaignStatus === "OPEN"
                    ? theme.COLORS.GREEN_200
                    : theme.COLORS.BLUE_200,
              }}
            >
              {campaignStatus === "OPEN" ? "Em andamento" : "Finalizado"}
            </Text>
          </View>
        </View>
      </View>

      {/* LISTA */}

      {filteredItems.length === 0 ? (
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
            Nenhum item encontrado.
          </Text>
        </View>
      ) : (
        filteredItems.map(renderAuditCard)
      )}

      {/* MODAL DE REATRIBUIÇÃO */}

      {itemToReassign && (
        <ReassignAssetModal
          visible={isReassignModalOpen}
          onClose={() => {
            setIsReassignModalOpen(false);
            setItemToReassign(null);
          }}
          itemId={itemToReassign}
          onSuccess={() => {
            setIsReassignModalOpen(false);

            setItemToReassign(null);
          }}
        />
      )}

      {/* FINALIZAR */}

      {campaignStatus === "OPEN" && items.length > 0 && (
        <Pressable
          onPress={onFinish}
          className="mb-6 flex-row items-center justify-center rounded-2xl py-4"
          style={{
            backgroundColor: theme.COLORS.BLUE_200,
          }}
        >
          <Check size={20} color="#ffffff" />

          <Text className="ml-2 font-bold text-white">
            Finalizar Inventário
          </Text>
        </Pressable>
      )}
    </View>
  );
}
